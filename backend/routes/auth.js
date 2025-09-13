import { Router } from 'express';
import bcrypt from 'bcrypt';
import { User } from '../models.js';
import { signToken } from '../auth.js';

const router = Router();

router.post('/register', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const existing = User.findByEmail(email);
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    const id = User.create({ email, password_hash: hash });
    const token = signToken({ id, email });

    res.json({ token });
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = User.findByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = signToken({ id: user.id, email: user.email });
    res.json({ token });
});

export default router;