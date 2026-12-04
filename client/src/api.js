const BASE = '/api/products';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const listProducts = (search = '') =>
  request(search ? `${BASE}?search=${encodeURIComponent(search)}` : BASE);

export const createProduct = (product) =>
  request(BASE, { method: 'POST', body: JSON.stringify(product) });

export const updateProduct = (id, product) =>
  request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(product) });

export const deleteProduct = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });
