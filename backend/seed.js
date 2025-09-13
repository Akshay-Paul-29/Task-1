import db from './db.js';
import { Product, initSchema } from './models.js';

function seed() {
    initSchema();

    db.exec('DELETE FROM products');

    const products = [
        { name: 'Laptop', description: 'High-performance laptop', price_cents: 99999, image_url: 'laptop.jpg', stock: 10 },
        { name: 'Smartphone', description: 'Latest smartphone', price_cents: 59999, image_url: 'smartphone.jpg', stock: 15 },
        { name: 'Headphones', description: 'Noise-cancelling headphones', price_cents: 19999, image_url: 'headphones.jpg', stock: 20 },
        { name: 'Smartwatch', description: 'Advanced smartwatch with health tracking', price_cents: 14999, image_url: 'smartwatch.jpg', stock: 25 },
        { name: 'Gaming Console', description: 'Next-gen gaming console for immersive play', price_cents: 49999, image_url: 'gamingconsole.jpg', stock: 8 },
        { name: 'Camera', description: 'Professional DSLR camera', price_cents: 29999, image_url: 'camera.jpg', stock: 12 }
    ];

    for (const p of products) {
        Product.create(p);
    }

    console.log('Database seeded successfully.');
}

seed();