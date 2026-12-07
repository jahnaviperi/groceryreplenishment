import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { api } from '../api/client';
import './Checkout.css';

const CUSTOMER_ID = 1;

function formatMoney(n) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n);
}

export default function Checkout() {
  const { lines, subtotal, setLineQuantity, removeLine, clearCart, totalItems } = useCart();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [complete, setComplete] = useState(false);

  const placeOrder = async () => {
    if (lines.length === 0) return;
    setError(null);
    setSubmitting(true);
    try {
      for (const line of lines) {
        await api.addOrUpdatePantryItem({
          CustomerID: CUSTOMER_ID,
          ProductID: line.productId,
          Quantity: line.quantity,
        });
      }
      clearCart();
      setComplete(true);
    } catch (e) {
      setError(e.message || 'Could not complete order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (complete) {
    return (
      <div className="checkout-page">
        <div className="checkout-card card checkout-success">
          <h1 className="page-title">Order placed</h1>
          <p className="muted">
            Items were added to your pantry. You can review quantities on the Pantry page.
          </p>
          <div className="checkout-success-actions">
            <Link to="/pantry" className="btn btn-primary">
              View Pantry
            </Link>
            <button type="button" className="btn" onClick={() => navigate('/')}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <h1 className="page-title">Checkout</h1>
      <p className="page-subtitle">Review your cart and place your order</p>

      {error && <div className="page-error checkout-error">{error}</div>}

      {lines.length === 0 ? (
        <div className="checkout-card card checkout-empty">
          <p className="muted">Your cart is empty.</p>
          <Link to="/recommendations" className="btn btn-primary">
            Browse recommendations
          </Link>
        </div>
      ) : (
        <>
          <div className="checkout-card card">
            <table className="checkout-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Line total</th>
                  <th aria-label="Remove" />
                </tr>
              </thead>
              <tbody>
                {lines.map((line) => (
                  <tr key={line.productId}>
                    <td>
                      <strong>{line.productName}</strong>
                    </td>
                    <td>{formatMoney(line.unitPrice)}</td>
                    <td>
                      <div className="checkout-qty">
                        <button
                          type="button"
                          className="btn btn-sm qty-btn"
                          onClick={() =>
                            setLineQuantity(line.productId, line.quantity - 1)
                          }
                          disabled={line.quantity <= 1}
                        >
                          −
                        </button>
                        <span className="qty-value">{line.quantity}</span>
                        <button
                          type="button"
                          className="btn btn-sm qty-btn"
                          onClick={() =>
                            setLineQuantity(line.productId, line.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>{formatMoney(line.quantity * line.unitPrice)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm checkout-remove"
                        onClick={() => removeLine(line.productId)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="checkout-summary">
              <p>
                <span className="muted">Items ({totalItems})</span>
              </p>
              <p className="checkout-total">
                <span>Estimated total</span>
                <strong>{formatMoney(subtotal)}</strong>
              </p>
            </div>
          </div>

          <div className="checkout-actions">
            <button
              type="button"
              className="btn btn-primary checkout-place"
              onClick={placeOrder}
              disabled={submitting}
            >
              {submitting ? 'Placing order…' : 'Place order'}
            </button>
            <Link to="/recommendations" className="btn">
              Continue shopping
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
