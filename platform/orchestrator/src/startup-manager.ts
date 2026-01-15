import { SchemaGenerator } from './schema-generator';
import { MigrationRunner } from './migration-runner';
import { randomUUID } from 'crypto';

interface StartupRequest {
    name: string;
    description: string;
    ownerEmail: string;
}

interface StartupResult {
    id: string;
    dbSchema: string;
    n8nUrl: string;
    status: 'provisioning' | 'active' | 'failed';
}

export class StartupManager {
    private schemaGen: SchemaGenerator;
    private migrationRunner: MigrationRunner;

    constructor() {
        this.schemaGen = new SchemaGenerator();
        this.migrationRunner = new MigrationRunner();
    }

    async createStartup(req: StartupRequest): Promise<StartupResult> {
        const startupId = randomUUID();
        console.log(`[Manager] Starting provisioning for ${req.name} (${startupId})`);

        // 1. Generate Schema using Ollama
        let schemaPisma = '';
        try {
            schemaPisma = await this.schemaGen.generateSchema(startupId, req.description);
        } catch (e) {
            throw new Error(`Schema generation failed: ${(e as Error).message}`);
        }

        // 2. Provision Database (Schema Isolation strategy)
        // We assume a shared Postgres instance, and we create a schema for this tenant.
        // Actually, 'prisma db push' or 'migrate' usually works on a DB level or requires search_path handling.
        // For strict isolation, we'll assume we are creating a *Database* or using a specific connection string with a schema.

        // Construct connection string for this specific tenant (assuming we have a master user/pass)
        // In a real K8s setup, we might provision a fresh user/password here.
        const dbName = `startup_${startupId.replace(/-/g, '_')}`;
        // Note: Creation of the physical DB needs to happen before migration if using DB isolation.
        // For this boilerplate, let's assume we use a master connection to create the DB first.

        // (Pseudocode for DB creation - would use 'pg' client here)
        // await pgClient.query(`CREATE DATABASE ${dbName}`); 

        const connectionString = process.env.BASE_DB_URL + `/${dbName}?schema=public`; // Example construction

        // 3. Run Migrations
        try {
            await this.migrationRunner.deployMigration(startupId, connectionString, schemaPisma);
        } catch (e) {
            throw new Error(`Migration failed: ${(e as Error).message}`);
        }

        // 4. Trigger Infrastructure (n8n & K8s)
        // This would call the K8s API or Helm to deploy the isolated pod
        await this.provisionInfrastructure(startupId, req);

        return {
            id: startupId,
            dbSchema: dbName,
            n8nUrl: `https://${startupId}.n8n.platform.com`,
            status: 'active'
        };
    }

    private async provisionInfrastructure(startupId: string, req: StartupRequest) {
        console.log(`[Manager] Spawning K8s resources for ${startupId}...`);
        // Here we would run: 
        // kubectl apply -f ... or helm install ...
        // passing in the specific DB credentials and creating the n8n container.
    }
}
