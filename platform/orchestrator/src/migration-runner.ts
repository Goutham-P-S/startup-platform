import { exec } from 'child_process';
import util from 'util';
import fs from 'fs/promises';
import path from 'path';

const execPromise = util.promisify(exec);

export class MigrationRunner {

    /**
     * Deploys the migrations to the specific tenant's database.
     * @param startupId Unique ID of the startup
     * @param connectionString Postgres connection string for the tenant's schema/DB
     * @param schemaContent The valid Prisma schema content (models only)
     */
    async deployMigration(startupId: string, connectionString: string, schemaContent: string): Promise<void> {
        const workDir = path.join(__dirname, '../active_tenants', startupId);
        await fs.mkdir(workDir, { recursive: true });

        // tailored datasource for this tenant
        const fullSchema = `
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

${schemaContent}
        `;

        const schemaPath = path.join(workDir, 'schema.prisma');
        await fs.writeFile(schemaPath, fullSchema);

        console.log(`[Migration] Deploying for ${startupId}...`);

        try {
            // "prisma migrate deploy" applies pending migrations
            // We might need "prisma db push" for rapid prototyping without migration history
            // Using db push is often better for AI generated schemas where we don't care about migration history files

            await execPromise(`npx prisma db push --schema="${schemaPath}" --accept-data-loss`, {
                env: {
                    ...process.env,
                    DATABASE_URL: connectionString
                }
            });

            console.log(`[Migration] Success for ${startupId}`);
        } catch (error) {
            console.error(`[Migration] Failed for ${startupId}:`, error);
            throw error;
        }
    }
}
