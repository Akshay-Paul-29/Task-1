const API_URL = 'http://localhost:4000/api';

export async function fetchProducts() {
    const res = await fetch(`${API_URL}/products`);
    if (!res.ok) throw new Error('Failed to fetch products');
    return await res.json();
}