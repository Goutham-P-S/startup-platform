import { Router } from 'express';
import { prisma } from '../services/prisma';

const router = Router();

router.get('/', async (req, res) => {
    try {
        const orders = await prisma.order.findMany({
            where: { startup_id: req.startupId },
            include: { items: true },
        });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { items, customer, total } = req.body;
        // items: { productId, quantity, price }[]

        const order = await prisma.order.create({
            data: {
                startup_id: req.startupId,
                customer,
                total,
                items: {
                    create: items.map((item: any) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        price: item.price
                    }))
                }
            },
            include: { items: true }
        });
        res.status(201).json(order);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create order' });
    }
});

export default router;
