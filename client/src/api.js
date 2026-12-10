const BASE = '/api/expenses';

async function request(url, options) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.errors ? data.errors.join(', ') : data.message || 'Request failed';
    throw new Error(msg);
  }
  return data;
}

export const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Other'];

export const getExpenses = (category) =>
  request(category ? `${BASE}?category=${encodeURIComponent(category)}` : BASE);
export const getSummary = () => request(`${BASE}/summary`);
export const createExpense = (body) => request(BASE, { method: 'POST', body: JSON.stringify(body) });
export const updateExpense = (id, body) =>
  request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteExpense = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });
