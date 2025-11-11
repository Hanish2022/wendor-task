const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';

export const api = {
  async getProducts() {
    const response = await fetch(`${API_BASE}/api/products`);
    if (!response.ok) {
      throw new Error('Failed to fetch products');
    }
    return response.json();
  },

  async getProduct(id) {
    const response = await fetch(`${API_BASE}/api/products/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch product');
    }
    return response.json();
  },

  async pay(productIds) {
    // Accept single ID or array of IDs
    const ids = Array.isArray(productIds) ? productIds : [productIds];
    const response = await fetch(`${API_BASE}/api/pay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ productIds: ids }),
    });
    if (!response.ok) {
      throw new Error('Payment failed');
    }
    return response.json();
  },
};

