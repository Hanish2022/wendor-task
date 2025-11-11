import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useState, useEffect, useMemo } from 'react';
import logoImage from '../assets/logo-green-fridge.gif';
import './Navbar.css';

function Navbar() {
  const { getTotalItems, getTotalPrice } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Memoize calculations to prevent recalculation on every render
  const totalItems = useMemo(() => getTotalItems(), [getTotalItems]);
  const totalPrice = useMemo(() => getTotalPrice(), [getTotalPrice]);
  
  // Memoize URLSearchParams to prevent recreation on every render
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const [selectedCategory, setSelectedCategory] = useState(() => searchParams.get('category') || 'all');

  const isCartPage = location.pathname === '/cart';
  const categories = ['All', 'Snacks', 'Salad Bowls', 'Wraps'];

  // Sync category from URL when location changes
  useEffect(() => {
    const urlCategory = searchParams.get('category') || 'all';
    if (urlCategory !== selectedCategory) {
      setSelectedCategory(urlCategory);
    }
  }, [location.search, selectedCategory]); // searchParams is memoized based on location.search

  // Update URL when category changes (only on products page)
  useEffect(() => {
    if (location.pathname === '/products') {
      const currentCategory = searchParams.get('category') || 'all';
      if (selectedCategory !== currentCategory) {
        const params = new URLSearchParams(location.search);
        if (selectedCategory && selectedCategory !== 'all') {
          params.set('category', selectedCategory);
        } else {
          params.delete('category');
        }
        const newSearch = params.toString();
        const newUrl = newSearch ? `/products?${newSearch}` : '/products';
        navigate(newUrl, { replace: true });
      }
    }
  }, [selectedCategory, location.pathname]);

  const handleCategoryClick = (category) => {
    const categoryValue = category.toLowerCase().replace(/\s+/g, '-');
    setSelectedCategory(categoryValue);
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="navbar-left">
          <Link to="/products" className="navbar-logo">
            <img src={logoImage} alt="Green Fridge Logo" className="logo-image" />
            <h1>Green Fridge Co.</h1>
          </Link>
          {!isCartPage && (
            <div className="category-filters">
              {categories.map((category) => {
                const categoryValue = category.toLowerCase().replace(/\s+/g, '-');
                const isActive = selectedCategory === categoryValue || 
                  (category === 'All' && (selectedCategory === 'all' || !selectedCategory));
                return (
                  <button
                    key={category}
                    className={`category-button ${isActive ? 'active' : ''}`}
                    onClick={() => handleCategoryClick(category)}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="navbar-right">
          {!isCartPage && totalItems > 0 && (
            <div className="cart-summary">
              <span className="cart-items-count">{totalItems} items</span>
              <span className="cart-total-price">₹{totalPrice.toFixed(2)}</span>
            </div>
          )}
          <Link to="/cart" className="cart-button">
            <div className="cart-icon-wrapper">
              <span className="cart-icon">🛍️</span>
              {totalItems > 0 && (
                <span className="cart-badge">{totalItems}</span>
              )}
            </div>
            <span className="cart-button-text">Cart</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

