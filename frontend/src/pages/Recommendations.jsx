import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useCart } from '../context/CartContext';
import './Recommendations.css';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'frequently_bought', label: 'Frequently Bought' },
  { key: 'expiring_soon', label: 'Expiring Soon Replacements' },
  { key: 'recipe_matches', label: 'Recipe Matches' },
];

function getReasonClass(reason) {
  if (!reason) return 'badge-info';
  const r = reason.toLowerCase();
  if (r.includes('low') || r.includes('running low')) return 'badge-danger';
  if (r.includes('expir')) return 'badge-warn';
  return 'badge-info';
}

function RecProductImage({ imageUrl, productName }) {
  const [failed, setFailed] = useState(false);
  const initial = productName?.charAt(0) || '?';

  if (!imageUrl || failed) {
    return (
      <span className="rec-image-placeholder" aria-hidden>
        {initial}
      </span>
    );
  }

  return (
    <img
      className="rec-product-photo"
      src={imageUrl}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export default function Recommendations() {
  const { addToCart, totalItems } = useCart();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantities, setQuantities] = useState({});

  const apiFilter = useMemo(
    () => (filter === 'recipe_matches' ? 'all' : filter),
    [filter]
  );

  useEffect(() => {
    setLoading(true);
    api
      .getRecommendations(apiFilter)
      .then((data) => {
        if (filter === 'recipe_matches') {
          const list = data.filter((r) => {
            const reason = (r.Reason || '').toLowerCase();
            const cat = (r.CategoryName || '').toLowerCase();
            return reason.includes('recipe') || cat.includes('produce') || reason.includes('salad');
          });
          setItems(list);
        } else {
          setItems(data);
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [filter, apiFilter]);

  const setQty = (productId, delta) => {
    const next = (quantities[productId] || 1) + delta;
    const value = Math.max(1, next);
    setQuantities((q) => ({ ...q, [productId]: value }));
  };

  const handleAddToCart = (productId, name, unitPrice) => {
    const qty = quantities[productId] || 1;
    const price =
      typeof unitPrice === 'number' && !Number.isNaN(unitPrice) ? unitPrice : 2.99;
    addToCart(productId, name, qty, price);
    setQuantities((q) => ({ ...q, [productId]: 1 }));
  };

  if (error) return <div className="page-error">Error: {error}. Is the backend running?</div>;

  return (
    <div className="recommendations-page">
      <h1 className="page-title">Your Recommendations</h1>

      <div className="rec-toolbar">
        <div className="filter-row">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`btn filter-btn ${filter === f.key ? 'active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="sort-row">
          <label htmlFor="sort-select" className="sort-label">Sort by:</label>
          <select id="sort-select" className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="relevance">Relevance</option>
            <option value="score">Score</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="page-loading">Loading…</div>
      ) : (
        <div className="recommendations-grid">
          {items.length === 0 ? (
            <p className="muted full-width">No recommendations for this filter.</p>
          ) : (
            [...items]
              .sort((a, b) => {
                if (sortBy === 'score') return (b.Score || 0) - (a.Score || 0);
                if (sortBy === 'name') return (a.ProductName || '').localeCompare(b.ProductName || '');
                return 0;
              })
              .map((r) => (
                <div key={r.RecommendationID} className="rec-card card">
                  <div className="rec-image">
                    <RecProductImage imageUrl={r.ImageURL} productName={r.ProductName} />
                  </div>
                  <div className="rec-body">
                    <h3 className="rec-name">{r.ProductName}</h3>
                    <p className="rec-size">{r.CategoryName || '—'}</p>
                    <span className={`badge rec-reason ${getReasonClass(r.Reason)}`}>
                      {r.Reason || 'Recommended for you'}
                    </span>
                    <div className="rec-actions">
                      <div className="qty-controls">
                        <button type="button" className="btn btn-sm qty-btn" onClick={() => setQty(r.ProductID, -1)}>−</button>
                        <span className="qty-value">{quantities[r.ProductID] || 1}</span>
                        <button type="button" className="btn btn-sm qty-btn" onClick={() => setQty(r.ProductID, 1)}>+</button>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm add-cart-btn"
                        onClick={() => handleAddToCart(r.ProductID, r.ProductName, r.UnitPrice)}
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))
          )}
        </div>
      )}

      {totalItems > 0 && (
        <footer className="rec-footer">
          <span className="rec-footer-text">
            {totalItems} item{totalItems !== 1 ? 's' : ''} in cart
          </span>
          <Link to="/checkout" className="btn btn-primary rec-footer-cta">
            Review cart & checkout
          </Link>
        </footer>
      )}
    </div>
  );
}
