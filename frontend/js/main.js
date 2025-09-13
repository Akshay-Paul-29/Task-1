import { fetchProducts } from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const products = await fetchProducts();
        const container = document.getElementById('products');
        products.forEach(p => {
            const div = document.createElement('div');
            div.className = 'product-card';
            div.innerHTML = `
                <img src="${p.image_url || 'https://via.placeholder.com/200'}" alt="${p.name}">
                <h3>${p.name}</h3>
                <p>${p.description}</p>
                <div class="price">$${(p.price_cents / 100).toFixed(2)}</div>
            `;
            container.appendChild(div);
        });
    } catch (err) {
        console.error(err);
    }
});