import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const STORAGE_KEY = 'smart-pantry-cart-v1';

function loadLines() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [lines, setLines] = useState(loadLines);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  const addToCart = useCallback((productId, productName, quantity = 1, unitPrice) => {
    const id = Number(productId);
    const qty = Math.max(1, Number(quantity) || 1);
    const price =
      typeof unitPrice === 'number' && !Number.isNaN(unitPrice) ? unitPrice : 2.99;

    setLines((prev) => {
      const i = prev.findIndex((l) => l.productId === id);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], quantity: next[i].quantity + qty };
        return next;
      }
      return [
        ...prev,
        {
          productId: id,
          productName: productName || 'Item',
          quantity: qty,
          unitPrice: price,
        },
      ];
    });
  }, []);

  const setLineQuantity = useCallback((productId, quantity) => {
    const id = Number(productId);
    const qty = Math.max(1, Number(quantity) || 1);
    setLines((prev) =>
      prev.map((l) => (l.productId === id ? { ...l, quantity: qty } : l))
    );
  }, []);

  const removeLine = useCallback((productId) => {
    const id = Number(productId);
    setLines((prev) => prev.filter((l) => l.productId !== id));
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const totalItems = useMemo(
    () => lines.reduce((s, l) => s + l.quantity, 0),
    [lines]
  );

  const subtotal = useMemo(
    () => lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0),
    [lines]
  );

  const value = useMemo(
    () => ({
      lines,
      addToCart,
      setLineQuantity,
      removeLine,
      clearCart,
      totalItems,
      subtotal,
    }),
    [lines, addToCart, setLineQuantity, removeLine, clearCart, totalItems, subtotal]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
