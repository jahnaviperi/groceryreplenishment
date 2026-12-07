import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { CartProvider } from './context/CartContext';
import Dashboard from './pages/Dashboard';
import Pantry from './pages/Pantry';
import Recommendations from './pages/Recommendations';
import RemindersCenter from './pages/RemindersCenter';
import Checkout from './pages/Checkout';
import ApiMockReference from './pages/ApiMockReference';

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/pantry" element={<Pantry />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/reminders" element={<RemindersCenter />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/mock-api" element={<ApiMockReference />} />
          </Routes>
        </Layout>
      </CartProvider>
    </BrowserRouter>
  );
}
