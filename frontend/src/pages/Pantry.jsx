import { useState, useEffect } from 'react';
import { api } from '../api/client';
import './Pantry.css';

export default function Pantry() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getInventory()
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (error) return <div className="page-error">Error: {error}. Is the backend running?</div>;

  return (
    <div className="pantry-page">
      <h1 className="page-title">Pantry</h1>
      <p className="page-subtitle">Your current inventory</p>

      {loading ? (
        <div className="page-loading">Loading pantry…</div>
      ) : (
        <div className="pantry-table-wrap card">
          {items.length === 0 ? (
            <p className="muted">No items in your pantry yet.</p>
          ) : (
            <table className="pantry-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Low stock at</th>
                  <th>Expiration</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.PantryItemID}>
                    <td>
                      <strong>{item.ProductName}</strong>
                      {item.Description && <span className="muted"> — {item.Description}</span>}
                    </td>
                    <td>{item.Quantity}</td>
                    <td>{item.LowStockThreshold}</td>
                    <td>{item.ExpirationDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
