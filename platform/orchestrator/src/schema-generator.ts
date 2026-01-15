import { Ollama } from 'ollama';
import fs from 'fs/promises';
import path from 'path';
import { exec } from 'child_process';
import util from 'util';

const execPromise = util.promisify(exec);
const ollama = new Ollama({ host: process.env.OLLAMA_HOST || 'http://localhost:11434' });

export class SchemaGenerator {
  private model: string;
  private useTemplate: boolean;

  constructor(model: string = 'llama3.1', useTemplate: boolean = false) {
    this.model = model;
    this.useTemplate = useTemplate;
  }

  /**
   * Generates a valid Prisma schema based on the startup description.
   * Combines LLM generation with automatic relation fixing.
   */
  async generateSchema(startupId: string, description: string, retries = 3): Promise<string> {
    // If template mode, return proven schema
    if (this.useTemplate) {
      console.log(`[SchemaGen] Using template schema for ${startupId}`);
      return this.getTemplateSchema();
    }

    // Try LLM generation with auto-fixing
    const prompt = `Generate a Prisma schema for: "${description}".
Requirements:
- Use String IDs with @default(cuid())
- Include User model (id, email, password, role, createdAt)
- Use Decimal for prices
- Output ONLY model definitions in a \`\`\`prisma\`\`\` code block
- Keep it simple with 3-5 models max`;

    for (let i = 0; i < retries; i++) {
      try {
        console.log(`[SchemaGen] LLM Attempt ${i + 1} for ${startupId}`);

        const response = await ollama.generate({
          model: this.model,
          prompt: prompt,
          stream: false
        });

        const codeBlockMatch = response.response.match(/\`\`\`(?:prisma)?([\s\S]*?)\`\`\`/);
        let schemaContent = codeBlockMatch ? codeBlockMatch[1] : response.response;

        // Clean and fix common mistakes
        schemaContent = this.cleanSchema(schemaContent);

        // Auto-fix missing relations
        schemaContent = this.fixRelations(schemaContent);

        const isValid = await this.validateSchema(startupId, schemaContent);
        if (isValid) {
          return schemaContent;
        }
        console.warn(`[SchemaGen] Attempt ${i + 1} failed validation.`);
      } catch (error) {
        console.error(`[SchemaGen] Error:`, error);
        if ((error as any).cause?.code === 'ECONNREFUSED') {
          throw new Error('Ollama is not reachable. Ensure Ollama is running on port 11434.');
        }
      }
    }

    // Fallback to template
    console.warn(`[SchemaGen] LLM failed, using template for ${startupId}`);
    return this.getTemplateSchema();
  }

  /**
   * Automatically adds missing reverse relation fields
   */
  private fixRelations(schema: string): string {
    // Parse models and their relations
    const modelRegex = /model\s+(\w+)\s*\{([^}]+)\}/g;
    const models = new Map<string, string>();
    const relations = new Map<string, Set<{ from: string, field: string, isArray: boolean }>>();

    let match;
    while ((match = modelRegex.exec(schema)) !== null) {
      const [fullMatch, modelName, body] = match;
      models.set(modelName, body);

      // Find relation fields in this model
      const relationRegex = /(\w+)\s+(\w+)(\[\])?\s+@relation/g;
      let relMatch;
      while ((relMatch = relationRegex.exec(body)) !== null) {
        const [, fieldName, targetModel, isArray] = relMatch;

        if (!relations.has(targetModel)) {
          relations.set(targetModel, new Set());
        }
        relations.get(targetModel)!.add({
          from: modelName,
          field: fieldName,
          isArray: !!isArray
        });
      }
    }

    // Add missing reverse relations
    let fixedSchema = schema;
    for (const [modelName, reverseRels] of relations.entries()) {
      const modelBody = models.get(modelName);
      if (!modelBody) continue;

      for (const rel of reverseRels) {
        // Check if reverse field exists
        const reverseFieldName = rel.from.toLowerCase() + 's';
        const reverseFieldRegex = new RegExp(`${reverseFieldName}\\s+${rel.from}\\[\\]`);

        if (!reverseFieldRegex.test(modelBody)) {
          // Add the missing reverse field
          const modelRegex = new RegExp(`(model\\s+${modelName}\\s*\\{[^}]+)(\\})`, 'g');
          fixedSchema = fixedSchema.replace(modelRegex, `$1  ${reverseFieldName} ${rel.from}[]$2`);
        }
      }
    }

    return fixedSchema;
  }

  private cleanSchema(content: string): string {
    return content
      .replace(/Integer/g, 'Int')
      .replace(/Decimal\(\d+,\s*\d+\)/g, 'Decimal')
      .replace(/id\s+Int\s+@id\s+@default\(cuid\(\)\)/g, 'id String @id @default(cuid())')
      .replace(/id\s+Int\s+@id\s+@default\(uuid\(\)\)/g, 'id String @id @default(uuid())')
      .replace(/generator client\s*\{[\s\S]*?\}/g, '')
      .replace(/datasource db\s*\{[\s\S]*?\}/g, '')
      .trim();
  }

  private getTemplateSchema(): string {
    return `
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  role      String   @default("USER")
  createdAt DateTime @default(now())
  orders    Order[]
  reviews   Review[]
}

model Product {
  id          String      @id @default(cuid())
  name        String
  description String
  price       Decimal
  inventory   Int
  createdAt   DateTime    @default(now())
  reviews     Review[]
  orderItems  OrderItem[]
}

model Order {
  id        String      @id @default(cuid())
  userId    String
  user      User        @relation(fields: [userId], references: [id])
  total     Decimal
  status    String      @default("PENDING")
  createdAt DateTime    @default(now())
  items     OrderItem[]
}

model OrderItem {
  id        String  @id @default(cuid())
  orderId   String
  order     Order   @relation(fields: [orderId], references: [id])
  productId String
  product   Product @relation(fields: [productId], references: [id])
  quantity  Int
  price     Decimal
}

model Review {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  productId String
  product   Product  @relation(fields: [productId], references: [id])
  rating    Int
  comment   String
  createdAt DateTime @default(now())
}
    `.trim();
  }

  private async validateSchema(startupId: string, content: string): Promise<boolean> {
    const tempDir = path.join(__dirname, '../temp', startupId);
    await fs.mkdir(tempDir, { recursive: true });

    const fullSchema = `
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

${content}
    `;

    const schemaPath = path.join(tempDir, 'schema.prisma');
    await fs.writeFile(schemaPath, fullSchema);

    try {
      await execPromise(`npx prisma format --schema="${schemaPath}"`);
      await execPromise(`npx prisma validate --schema="${schemaPath}"`);
      return true;
    } catch (e) {
      console.error(`[SchemaGen] Validation error:`, (e as Error).message);
      return false;
    }
  }
}
