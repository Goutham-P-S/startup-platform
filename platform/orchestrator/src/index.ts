import express from 'express';
import { StartupManager } from './startup-manager';

const app = express();
app.use(express.json());

const manager = new StartupManager();

// Endpoint to trigger startup creation
app.post('/startups', async (req, res) => {
    const { name, description, ownerEmail } = req.body;
    try {
        const result = await manager.createStartup({ name, description, ownerEmail });
        res.status(201).json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create startup', details: (error as Error).message });
    }
});

// Feedback Loop: Ingest logs/feedback for AI improvement
app.post('/feedback', async (req, res) => {
    const { startupId, logEntry, correction } = req.body;
    // TODO: Write to vector store or context DB for Ollama to learn
    console.log(`[Feedback] Received for ${startupId}:`, logEntry, correction);

    // For now, just append to a local file for context retrieval
    // In production, this would go to a vector DB
    res.status(200).json({ status: 'Feedback recorded' });
});

app.get('/health', (req, res) => res.send('OK'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Orchestrator running on port ${PORT}`);
});
