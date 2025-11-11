import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { ScreensaverProvider } from './context/ScreensaverContext';
import Navbar from './components/Navbar';
import Products from './pages/Products';
import Cart from './pages/Cart';
import Screensaver from './components/Screensaver';
import './App.css';

function App() {
  return (
    <CartProvider>
      <ScreensaverProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Navigate to="/products" replace />} />
            <Route path="/products" element={<Products />} />
            <Route path="/cart" element={<Cart />} />
          </Routes>
          <Screensaver />
        </BrowserRouter>
      </ScreensaverProvider>
    </CartProvider>
  );
}

export default App;

