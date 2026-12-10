import { useCallback, useEffect, useState } from 'react';
import * as api from './api.js';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import Summary from './components/Summary.jsx';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const [list, sum] = await Promise.all([api.getExpenses(filter), api.getSummary()]);
      setExpenses(list);
      setSummary(sum);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (data) => {
    if (editing) {
      await api.updateExpense(editing._id, data);
      setEditing(null);
    } else {
      await api.createExpense(data);
    }
    await load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.deleteExpense(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="container">
      <h1>💸 Expense Tracker</h1>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        <div>
          <ExpenseForm editing={editing} onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
          <Summary summary={summary} />
        </div>
        <div>
          <div className="row">
            <label htmlFor="filter">Filter:</label>
            <select id="filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">All categories</option>
              {api.CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          {loading ? <p>Loading…</p> : <ExpenseList expenses={expenses} onEdit={setEditing} onDelete={handleDelete} />}
        </div>
      </div>
    </main>
  );
}
