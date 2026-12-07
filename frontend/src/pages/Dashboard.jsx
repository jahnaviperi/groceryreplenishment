import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useCart } from '../context/CartContext';
import './Dashboard.css';

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function DismissIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M15 9l-6 6M9 9l6 6" />
    </svg>
  );
}

export default function Dashboard() {
  const { addToCart } = useCart();
  const [inventory, setInventory] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    Promise.all([
      api.getInventory(),
      api.getRecommendations(),
      api.getReminders(),
    ])
      .then(([inv, recs, rem]) => {
        setInventory(inv);
        setRecommendations(recs.slice(0, 8));
        setReminders(rem.filter((r) => r.Status === 'Active').slice(0, 10));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleAddToCart = (productId, name, unitPrice) => {
    const price =
      typeof unitPrice === 'number' && !Number.isNaN(unitPrice) ? unitPrice : 2.99;
    addToCart(productId, name, 1, price);
    setToast(`Added "${name}" to cart.`);
    window.setTimeout(() => setToast(null), 3200);
  };

  const lowStockCount = inventory.filter((i) => Number(i.Quantity) <= Number(i.LowStockThreshold || 0)).length;
  const totalUnits = inventory.reduce((sum, i) => sum + Number(i.Quantity), 0);
  const totalItems = inventory.length;
  const expiringSoonCount = reminders.filter((r) => r.ReminderType === 'Expiration').length;
  const pantryPreview = inventory.slice(0, 12);
  const healthyCount = totalItems - lowStockCount;
  const outOfStockCount = inventory.filter((i) => Number(i.Quantity) === 0).length;

  let goodPct = totalItems ? Math.round((healthyCount / totalItems) * 100) : 65;
  let lowPct = totalItems ? Math.round((lowStockCount / totalItems) * 100) : 25;
  let outPct = totalItems ? Math.round((outOfStockCount / totalItems) * 100) : 10;
  if (totalItems && goodPct + lowPct + outPct !== 100) outPct = 100 - goodPct - lowPct;

  if (loading) return <div className="page-loading">Loading dashboard…</div>;
  if (error) return <div className="page-error">Error: {error}. Is the backend running on port 3001?</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-panels">
        <section className="panel panel-overview">
          <h2 className="panel-title">Pantry Overview</h2>
          <div className="donut-chart">
            <svg viewBox="0 0 36 36" className="donut-ring">
              <circle className="donut-segment good" r="15.9" cx="18" cy="18" strokeDasharray={`${goodPct} ${100 - goodPct}`} strokeDashoffset={0} />
              <circle className="donut-segment low" r="15.9" cx="18" cy="18" strokeDasharray={`${lowPct} ${100 - lowPct}`} strokeDashoffset={-goodPct} />
              <circle className="donut-segment out" r="15.9" cx="18" cy="18" strokeDasharray={`${outPct} ${100 - outPct}`} strokeDashoffset={-(goodPct + lowPct)} />
            </svg>
            <div className="donut-legend">
              <span className="donut-legend-item good">Good Stock {goodPct}%</span>
              <span className="donut-legend-item low">Low Stock {lowPct}%</span>
              <span className="donut-legend-item out">Out of Stock {outPct}%</span>
            </div>
          </div>
          <div className="quick-stats">
            <p>Total Items: <strong>{totalItems}</strong></p>
            <p>Low Stock: <strong>{lowStockCount} items</strong></p>
            <p>Expiring Soon: <strong>{expiringSoonCount} items</strong></p>
          </div>
          <Link to="/pantry" className="btn btn-primary panel-cta">View Pantry</Link>
        </section>

        <section className="panel panel-recommendations">
          <h2 className="panel-title">Top Recommendations</h2>
          {recommendations.length === 0 ? (
            <p className="muted">No recommendations right now.</p>
          ) : (
            <ul className="rec-list">
              {recommendations.map((r) => (
                <li key={r.RecommendationID} className="rec-list-item">
                  <div className="rec-list-thumb">
                    <span className="rec-list-thumb-inner">{r.ProductName?.charAt(0) || '?'}</span>
                  </div>
                  <span className="rec-list-name">{r.ProductName}</span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleAddToCart(r.ProductID, r.ProductName, r.UnitPrice)}
                  >
                    Add to Cart
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Link to="/recommendations" className="btn btn-primary panel-cta">See All Recommendations</Link>
        </section>

        <section className="panel panel-alerts">
          <h2 className="panel-title">Reminders & Alerts</h2>
          {reminders.length === 0 ? (
            <p className="muted">No active reminders.</p>
          ) : (
            <ul className="alert-list">
              {reminders.map((r) => (
                <li key={r.ReminderID} className="alert-box">
                  <p className="alert-text">
                    {r.ReminderType === 'Expiration'
                      ? `${r.ProductName} expiring soon${r.ExpirationDate ? ` (${r.ExpirationDate})` : ''}`
                      : `${r.ProductName} low stock (${r.Quantity} remaining)`}
                  </p>
                  <div className="alert-buttons">
                    <button type="button" className="alert-icon-btn" onClick={() => api.updateReminderStatus(r.ReminderID, 'Snoozed').then(() => api.getReminders().then((list) => setReminders(list.filter((x) => x.Status === 'Active').slice(0, 10)))).catch((e) => setError(e.message))} title="Snooze">
                      <BellIcon />
                      <span>Snooze</span>
                    </button>
                    <button type="button" className="alert-icon-btn" onClick={() => api.updateReminderStatus(r.ReminderID, 'Dismissed').then(() => api.getReminders().then((list) => setReminders(list.filter((x) => x.Status === 'Active').slice(0, 10)))).catch((e) => setError(e.message))} title="Dismiss">
                      <DismissIcon />
                      <span>Dismiss</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link to="/reminders" className="btn btn-primary panel-cta">Manage Reminders</Link>
        </section>
      </div>

      <section className="dashboard-pantry-preview card">
        <div className="dashboard-pantry-head">
          <h2 className="panel-title">Pantry items</h2>
          <Link to="/pantry" className="btn btn-sm">View all</Link>
        </div>
        {pantryPreview.length === 0 ? (
          <p className="muted">No pantry items yet.</p>
        ) : (
          <div className="pantry-preview-wrap">
            <table className="pantry-preview-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Expires</th>
                </tr>
              </thead>
              <tbody>
                {pantryPreview.map((row) => (
                  <tr key={row.PantryItemID}>
                    <td>{row.ProductName}</td>
                    <td>{row.Quantity}</td>
                    <td>{row.ExpirationDate || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
