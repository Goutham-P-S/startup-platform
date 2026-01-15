import { Router } from 'express';
import { prisma } from '../services/prisma';

const router = Router();

router.get('/', async (req, res) => {
    try {
        const logs = await prisma.log.findMany({
            where: { startup_id: req.startupId },
            orderBy: { timestamp: 'desc' },
            take: 100
        });
        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch logs' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { level, message, meta } = req.body;
        const log = await prisma.log.create({
            data: {
                startup_id: req.startupId,
                level,
                message,
                meta
            },
        });
        res.status(201).json(log);
    } catch (err) {
        res.status(500).json({ error: 'Failed to create log' });
    }
});

export default router;
