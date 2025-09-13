import db from './db.js';

export function initSchema() {
    db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price_cents INTEGER NOT NULL,
        image_url TEXT,
        stock INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        total_cents INTEGER NOT NULL,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        price_cents INTEGER NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id)
    );
    `);
}

export const User = {
    create({ email, password_hash }) {
        const st = db.prepare(`INSERT INTO users (email, password_hash) VALUES (?, ?)`).run(email, password_hash);
        return st.lastInsertRowid;
    },
    findByEmail(email) {
        return db.prepare(`SELECT * FROM users WHERE email = ?`).get(email);
    },
    findById(id) {
        return db.prepare(`SELECT id, email, created_at FROM users WHERE id = ?`).get(id);
    }
};

export const Product = {
    all() {
        return db.prepare(`SELECT * FROM products ORDER BY id DESC`).all();
    },
    find(id) {
        return db.prepare(`SELECT * FROM products WHERE id = ?`).get(id);
    },
    create(p) {
        const st = db.prepare(`INSERT INTO products (name, description, price_cents, image_url, stock) VALUES (?, ?, ?, ?, ?)`)
            .run(p.name, p.description || '', p.price_cents, p.image_url || '', p.stock ?? 0);
        return st.lastInsertRowid;
    }
};

export const Order = {
    create({ user_id, items }) {
        let total = 0;
        const products = items.map(i => ({
            ...i,
            product: db.prepare(`SELECT * FROM products WHERE id = ?`).get(i.product_id)
        }));

        for (const i of products) {
            if (!i.product) throw new Error(`Product ${i.product_id} not found`);
            if (i.quantity <= 0) throw new Error(`Invalid quantity for product ${i.product_id}`);
            total += i.product.price_cents * i.quantity;
        }

        const orderStmt = db.prepare(`INSERT INTO orders (user_id, total_cents) VALUES (?, ?)`);
        const itemStmt = db.prepare(`INSERT INTO order_items (order_id, product_id, quantity, price_cents) VALUES (?, ?, ?, ?)`);

        const tx = db.transaction(() => {
            const orderId = orderStmt.run(user_id, total).lastInsertRowid;
            for (const i of products) {
                itemStmt.run(orderId, i.product_id, i.quantity, i.product.price_cents);
                db.prepare(`UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`)
                    .run(i.quantity, i.product_id, i.quantity);
            }
            return orderId;
        });

        const orderId = tx();
        return { id: orderId, total_cents: total };
    }
};