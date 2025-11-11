import { memo, useMemo } from 'react';
import { useCart } from '../context/CartContext';
import './ProductCard.css';

function ProductCard({ product, index }) {
  const { addToCart, removeFromCart, updateQuantity, cartItems } = useCart();
  
  // Format index as 01, 02, 03, etc.
  const formattedIndex = String(index || 0).padStart(2, '0');

  // Check if product is in cart
  const cartItem = cartItems.find((item) => item.id === product.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  const handleAddToCart = () => {
    addToCart(product);
  };

  const handleIncrease = () => {
    if (quantity === 0) {
      addToCart(product);
    } else {
      updateQuantity(product.id, quantity + 1);
    }
  };

  const handleDecrease = () => {
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1);
    } else {
      removeFromCart(product.id);
    }
  };

  // Memoize image URL to prevent regeneration on each render
  const imageUrl = useMemo(() => {
    if (product.image_url && product.image_url.startsWith('http')) {
      return product.image_url;
    }
    // Fallback to placeholder - use product.id to ensure same image for same product
    return `https://picsum.photos/200/200?random=${product.id}`;
  }, [product.image_url, product.id]);

  return (
    <div className="product-card">
      <div className="product-number">{formattedIndex}</div>
      <div className="product-image">
        <img 
          src={imageUrl} 
          alt={product.name}
          loading="lazy"
        />
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-category">{product.category}</p>
        <p className="product-price">₹{product.price.toFixed(2)}</p>
        {quantity === 0 ? (
          <button 
            className="add-to-cart-button"
            onClick={handleAddToCart}
          >
            Add to Cart
          </button>
        ) : (
          <div className="quantity-selector">
            <button 
              className="quantity-button"
              onClick={handleDecrease}
            >
              -
            </button>
            <span className="quantity-value">{quantity}</span>
            <button 
              className="quantity-button"
              onClick={handleIncrease}
            >
              +
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

ProductCard.displayName = 'ProductCard';

// Custom comparison function to prevent unnecessary re-renders
// Only re-render if product data actually changed
export default memo(ProductCard, (prevProps, nextProps) => {
  return (
    prevProps.product?.id === nextProps.product?.id &&
    prevProps.product?.name === nextProps.product?.name &&
    prevProps.product?.price === nextProps.product?.price &&
    prevProps.product?.image_url === nextProps.product?.image_url &&
    prevProps.product?.category === nextProps.product?.category &&
    prevProps.index === nextProps.index
  );
});

