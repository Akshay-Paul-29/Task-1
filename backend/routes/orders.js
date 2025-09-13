import { Router } from 'express';
import { Order } from '../models.js';
import { authRequired } from '../auth.js';

const router = Router();

router.post('/', authRequired, (req, res) => {
    try {
        const { items } = req.body; // [{ product_id, quantity }]
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'No items' });
        }

        const order = Order.create({ user_id: req.user.id, items });
        res.json({ message: 'Order placed', order });
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

export default router;