import { useCallback, useEffect, useMemo, useState } from 'react';
import { listProducts, createProduct, updateProduct, deleteProduct } from './api';
import ProductForm from './ProductForm';

const LOW_STOCK = 10;
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

function expiryStatus(dateStr) {
  if (!dateStr) return null;
  const days = Math.ceil((new Date(dateStr) - new Date()) / 86400000);
  if (days < 0) return { label: 'Expired', cls: 'danger' };
  if (days <= 30) return { label: `${days}d left`, cls: 'warn' };
  return null;
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, product = edit

  const load = useCallback(async (q) => {
    setLoading(true);
    setError('');
    try {
      setProducts(await listProducts(q));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 250);
    return () => clearTimeout(t);
  }, [search, load]);

  const stats = useMemo(
    () => ({
      count: products.length,
      units: products.reduce((s, p) => s + p.quantity, 0),
      value: products.reduce((s, p) => s + p.quantity * p.price, 0),
      low: products.filter((p) => p.quantity < LOW_STOCK).length,
    }),
    [products]
  );

  async function handleSave(data) {
    if (editing?.id) await updateProduct(editing.id, data);
    else await createProduct(data);
    setEditing(null);
    await load(search);
  }

  async function handleDelete(p) {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(p.id);
      await load(search);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>📦 Inventory Manager</h1>
          <p className="muted">React · Express · Sequelize · PostgreSQL</p>
        </div>
        <button className="btn primary" onClick={() => setEditing({})}>
          + Add product
        </button>
      </header>

      <section className="stats">
        <div className="stat"><span>Products</span><strong>{stats.count}</strong></div>
        <div className="stat"><span>Units in stock</span><strong>{stats.units}</strong></div>
        <div className="stat"><span>Stock value</span><strong>{inr.format(stats.value)}</strong></div>
        <div className="stat"><span>Low stock (&lt;{LOW_STOCK})</span><strong className={stats.low ? 'text-warn' : ''}>{stats.low}</strong></div>
      </section>

      <input
        className="search"
        placeholder="Search by name, SKU or category…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {error && <div className="alert">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>SKU</th>
              <th>Category</th>
              <th className="num">Qty</th>
              <th className="num">Price</th>
              <th>Expiry</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading && products.length === 0 ? (
              <tr><td colSpan="7" className="empty">Loading…</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan="7" className="empty">No products yet. Click “Add product” to create one.</td></tr>
            ) : (
              products.map((p) => {
                const exp = expiryStatus(p.expiryDate);
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="name">{p.name}</div>
                      {p.description && <div className="muted small">{p.description}</div>}
                    </td>
                    <td><code>{p.sku}</code></td>
                    <td>{p.category || <span className="muted">—</span>}</td>
                    <td className="num">
                      {p.quantity}
                      {p.quantity < LOW_STOCK && <span className="badge warn">Low</span>}
                    </td>
                    <td className="num">{inr.format(p.price)}</td>
                    <td>
                      {p.expiryDate || <span className="muted">—</span>}
                      {exp && <span className={`badge ${exp.cls}`}>{exp.label}</span>}
                    </td>
                    <td className="row-actions">
                      <button className="btn small ghost" onClick={() => setEditing(p)}>Edit</button>
                      <button className="btn small danger" onClick={() => handleDelete(p)}>Delete</button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <ProductForm
          initial={editing.id ? editing : null}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}
    </div>
  );
}
