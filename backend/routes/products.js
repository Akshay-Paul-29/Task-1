import { Router } from 'express';
import { Product } from '../models.js';

const router = Router();

router.get('/', (req, res) => {
    res.json(Product.all());
});

router.get('/:id', (req, res) => {
    const p = Product.find(req.params.id);
    if (!p) return res.status(404).json({ error: 'Not found' });
    res.json(p);
});

export default router;