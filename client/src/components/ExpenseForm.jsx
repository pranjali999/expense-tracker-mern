import { useEffect, useState } from 'react';
import { CATEGORIES } from '../api.js';

const today = () => new Date().toISOString().slice(0, 10);
const empty = { title: '', amount: '', category: 'Food', date: today(), note: '' };

export default function ExpenseForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setForm(
      editing
        ? { ...editing, amount: String(editing.amount), date: editing.date.slice(0, 10), note: editing.note || '' }
        : empty
    );
  }, [editing]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    // Client-side validation (server validates again)
    if (!form.title.trim()) return setError('Title is required');
    if (!(Number(form.amount) > 0)) return setError('Amount must be greater than 0');
    try {
      setError('');
      await onSubmit({ ...form, amount: Number(form.amount) });
      if (!editing) setForm(empty);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>
      <input name="title" placeholder="Title" value={form.title} onChange={change} maxLength={100} />
      <input name="amount" type="number" step="0.01" placeholder="Amount (₹)" value={form.amount} onChange={change} />
      <select name="category" value={form.category} onChange={change}>
        {CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <input name="date" type="date" value={form.date} onChange={change} />
      <input name="note" placeholder="Note (optional)" value={form.note} onChange={change} maxLength={300} />
      {error && <p className="error">{error}</p>}
      <div className="row">
        <button type="submit">{editing ? 'Save changes' : 'Add'}</button>
        {editing && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
