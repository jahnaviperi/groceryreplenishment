import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './Layout.css';

function LogoIcon() {
  return (
    <svg className="logo-icon" width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M14 3L4 10v12h7v-7h6v7h7V10L14 3z" fill="currentColor" />
      <path d="M20 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" fill="#16a34a" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
    </svg>
  );
}

function ChevronDown() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}

export default function Layout({ children }) {
  const location = useLocation();
  const { totalItems } = useCart();
  const nav = [
    { path: '/', label: 'Dashboard' },
    { path: '/pantry', label: 'Pantry' },
    { path: '/recommendations', label: 'Recommendations' },
    { path: '/reminders', label: 'Reminders' },
  ];

  return (
    <div className="layout">
      <header className="header">
        <Link to="/" className="logo">
          <LogoIcon />
          <span>Smart Pantry</span>
        </Link>
        <nav className="nav">
          {nav.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={`nav-link ${location.pathname === path ? 'active' : ''}`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Link to="/checkout" className="cart-link" aria-label={`Shopping cart, ${totalItems} items`}>
          <span className="cart-link-inner">
            <CartIcon />
            <span className="cart-label">Cart</span>
            {totalItems > 0 ? (
              <span className="cart-badge">{totalItems > 99 ? '99+' : totalItems}</span>
            ) : null}
          </span>
        </Link>
        <div className="user-menu">
          <span className="user-icon" aria-hidden><UserIcon /></span>
          <span className="user-name">John Doe</span>
          <span className="user-chevron" aria-hidden><ChevronDown /></span>
        </div>
      </header>
      <main className="main">{children}</main>
    </div>
  );
}
