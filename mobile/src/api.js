import Constants from 'expo-constants';

export const API_URL = Constants.expoConfig?.extra?.apiUrl ?? '';
const BASE = `${API_URL}/api/products`;

async function request(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let res;
  try {
    res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: controller.signal,
      ...options,
    });
  } catch (err) {
    throw new Error(
      err.name === 'AbortError'
        ? 'The server took too long to respond.'
        : 'Cannot reach the server. Check your internet connection.'
    );
  } finally {
    clearTimeout(timer);
  }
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
