import { Router } from 'express';
import { prisma } from '../services/prisma';

const router = Router();

router.get('/', async (req, res) => {
    try {
        const feedback = await prisma.feedback.findMany({
            where: { startup_id: req.startupId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(feedback);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch feedback' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { content, rating, userId } = req.body;
        const feedback = await prisma.feedback.create({
            data: {
                startup_id: req.startupId,
                content,
                rating,
                userId
            },
        });
        res.status(201).json(feedback);
    } catch (err) {
        res.status(500).json({ error: 'Failed to submit feedback' });
    }
});

export default router;
