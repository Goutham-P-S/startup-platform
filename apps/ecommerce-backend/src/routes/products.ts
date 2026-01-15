import { Router } from 'express';
import { prisma } from '../services/prisma';

const router = Router();

router.get('/', async (req, res) => {
    try {
        const products = await prisma.product.findMany({
            where: { startup_id: req.startupId },
        });
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { name, price, description, stock } = req.body;
        const product = await prisma.product.create({
            data: {
                startup_id: req.startupId,
                name,
                price,
                description,
                stock
            },
        });
        res.status(201).json(product);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create product' });
    }
});

export default router;
