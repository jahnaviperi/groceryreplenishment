import { useState, useEffect } from 'react';
import { api } from '../api/client';
import { useCart } from '../context/CartContext';
import './RemindersCenter.css';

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

export default function RemindersCenter() {
  const { addToCart } = useCart();
  const [reminders, setReminders] = useState([]);
  const [productPrices, setProductPrices] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const load = () => {
    api.getReminders()
      .then((list) => setReminders(list.filter((r) => r.Status === 'Active')))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api
      .getProducts()
      .then((products) => {
        const map = {};
        for (const p of products) {
          if (p.UnitPrice != null) map[p.ProductID] = Number(p.UnitPrice);
        }
        setProductPrices(map);
      })
      .catch(() => {});
  }, []);

  useEffect(() => load(), []);

  const snooze = (reminderId) => {
    api.updateReminderStatus(reminderId, 'Snoozed').then(load).catch((e) => setError(e.message));
  };
  const dismiss = (reminderId) => {
    api.updateReminderStatus(reminderId, 'Dismissed').then(load).catch((e) => setError(e.message));
  };
  const handleAddToCart = (productId, name) => {
    const id = Number(productId);
    const v = productPrices[id];
    const price = typeof v === 'number' && !Number.isNaN(v) ? v : 2.99;
    addToCart(productId, name, 1, price);
    setToast(`Added "${name}" to cart.`);
    window.setTimeout(() => setToast(null), 3200);
  };

  if (error) return <div className="page-error">Error: {error}. Is the backend running?</div>;

  return (
    <div className="reminders-page">
      {toast && <div className="reminders-toast" role="status">{toast}</div>}
      <h1 className="page-title">Reminders</h1>
      <p className="page-subtitle">Manage your alerts and notifications</p>

      {loading ? (
        <div className="page-loading">Loading reminders…</div>
      ) : (
        <div className="reminders-list">
          {reminders.length === 0 ? (
            <p className="muted">No active reminders. You’re all set.</p>
          ) : (
            reminders.map((r) => (
              <div key={r.ReminderID} className="reminder-row card">
                <span className={`badge ${r.ReminderType === 'Expiration' ? 'badge-warn' : 'badge-danger'}`}>
                  {r.ReminderType}
                </span>
                <div className="reminder-detail">
                  <strong>{r.ProductName}</strong>
                  {r.ReminderType === 'Low Stock' && (
                    <span className="muted"> — Quantity: {r.Quantity} (below threshold)</span>
                  )}
                  {r.ReminderType === 'Expiration' && (
                    <span className="muted"> — Expires: {r.ExpirationDate}</span>
                  )}
                </div>
                <div className="reminder-actions">
                  <button type="button" className="reminder-icon-btn" onClick={() => snooze(r.ReminderID)} title="Snooze">
                    <BellIcon />
                    <span>Snooze</span>
                  </button>
                  <button type="button" className="reminder-icon-btn" onClick={() => dismiss(r.ReminderID)} title="Dismiss">
                    <DismissIcon />
                    <span>Dismiss</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleAddToCart(r.ProductID, r.ProductName)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
