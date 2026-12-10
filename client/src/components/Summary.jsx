export default function Summary({ summary }) {
  if (!summary) return null;
  return (
    <div className="card">
      <h2>Summary</h2>
      <p className="total">Total: ₹{summary.total.toFixed(2)}</p>
      <ul className="plain">
        {summary.byCategory.map((c) => (
          <li key={c.category}>
            {c.category}: ₹{c.total.toFixed(2)} <span className="muted">({c.count})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
