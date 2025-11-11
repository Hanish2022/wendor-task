import { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';
import './Products.css';

function Products() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showLoadingAnimation, setShowLoadingAnimation] = useState(true);
  const [randomSnacks, setRandomSnacks] = useState([]);
  const [randomWraps, setRandomWraps] = useState([]);

  // Get category filter from URL
  const searchParams = new URLSearchParams(location.search);
  const selectedCategory = searchParams.get('category') || 'all';

  // Load products on mount
  useEffect(() => {
    loadProducts();
  }, []);

  // Generate random selections for snacks and wraps when products load
  // Only regenerate if products array is first loaded or completely changes
  useEffect(() => {
    if (products.length > 0 && randomSnacks.length === 0 && randomWraps.length === 0) {
      // Generate random snacks (10 products)
      const shuffledSnacks = [...products].sort(() => 0.5 - Math.random());
      setRandomSnacks(shuffledSnacks.slice(0, 10));
      
      // Generate random wraps (10 products)
      const shuffledWraps = [...products].sort(() => 0.5 - Math.random());
      setRandomWraps(shuffledWraps.slice(0, 10));
    }
  }, [products.length, randomSnacks.length, randomWraps.length]);

  // Filter products based on category
  useEffect(() => {
    if (selectedCategory === 'all' || !selectedCategory) {
      setFilteredProducts(products);
    } else if (selectedCategory === 'snacks') {
      // Show random 10 products for snacks
      setFilteredProducts(randomSnacks);
    } else if (selectedCategory === 'wraps') {
      // Show random 10 products for wraps
      setFilteredProducts(randomWraps);
    } else if (selectedCategory === 'salad-bowls') {
      // Filter salad bowls by actual category match
      const filtered = products.filter(product => {
        const category = product.category?.toLowerCase() || '';
        const name = product.name?.toLowerCase() || '';
        const description = product.meta_data?.description?.toLowerCase() || '';
        const searchText = `${category} ${name} ${description}`;
        return searchText.includes('salad') || searchText.includes('bowl');
      });
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [selectedCategory, products, randomSnacks, randomWraps]);

  // Handle 0.5-second loading animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLoadingAnimation(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await api.getProducts();
      setProducts(data);
      setFilteredProducts(data);
      setError(null);
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Failed to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Memoize product cards to prevent recreation on every render
  const productCards = useMemo(() => 
    filteredProducts.map((product, index) => (
      <ProductCard key={product.id} product={product} index={index + 1} />
    )),
    [filteredProducts]
  );

  if (loading && products.length === 0) {
    return (
      <div className="products-container">
        <div className="loading">Loading products...</div>
      </div>
    );
  }

  if (error && products.length === 0) {
    return (
      <div className="products-container">
        <div className="error">{error}</div>
        <button onClick={loadProducts} className="retry-button">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="products-container">
      <h1 className="products-title">Products</h1>
      <div className={`products-grid ${showLoadingAnimation ? 'blurred' : ''}`}>
        {productCards}
      </div>
      {showLoadingAnimation && (
        <div className="loading-overlay">
          <div className="loading-spinner">
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
          </div>
          <p className="loading-text">Loading Products...</p>
        </div>
      )}
    </div>
  );
}

export default Products;

