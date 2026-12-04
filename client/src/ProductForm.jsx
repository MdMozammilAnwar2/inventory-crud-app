import { useState } from 'react';

const EMPTY = {
  name: '',
  sku: '',
  category: '',
  quantity: 0,
  price: 0,
  expiryDate: '',
  description: '',
};

export default function ProductForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...(initial || {}),
    category: initial?.category ?? '',
    expiryDate: initial?.expiryDate ?? '',
    description: initial?.description ?? '',
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave({
        name: form.name,
        sku: form.sku,
        category: form.category,
        quantity: Number(form.quantity),
        price: Number(form.price),
        expiryDate: form.expiryDate,
        description: form.description,
      });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onCancel}>
      <form className="modal" onSubmit={handleSubmit} onMouseDown={(e) => e.stopPropagation()}>
        <h2>{initial ? 'Edit product' : 'Add product'}</h2>
        {error && <div className="alert">{error}</div>}

        <div className="grid">
          <label>
            Name *
            <input value={form.name} onChange={set('name')} required autoFocus />
          </label>
          <label>
            SKU *
            <input value={form.sku} onChange={set('sku')} required />
          </label>
          <label>
            Category
            <input value={form.category} onChange={set('category')} placeholder="e.g. Shampoo" />
          </label>
          <label>
            Expiry date
            <input type="date" value={form.expiryDate} onChange={set('expiryDate')} />
          </label>
          <label>
            Quantity *
            <input type="number" min="0" step="1" value={form.quantity} onChange={set('quantity')} required />
          </label>
          <label>
            Price (₹) *
            <input type="number" min="0" step="0.01" value={form.price} onChange={set('price')} required />
          </label>
        </div>

        <label>
          Description
          <textarea rows="3" value={form.description} onChange={set('description')} />
        </label>

        <div className="actions">
          <button type="button" className="btn ghost" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}
