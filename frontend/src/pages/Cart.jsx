import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useScreensaver } from '../context/ScreensaverContext';
import { api } from '../services/api';
import { wsService } from '../services/websocket';
import './Cart.css';

function Cart() {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, updateQuantity, getTotalPrice, clearCart } = useCart();
  const { blockScreensaver, unblockScreensaver } = useScreensaver();
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentProgress, setPaymentProgress] = useState(0);
  const [isVending, setIsVending] = useState(false);
  const [vendingProgress, setVendingProgress] = useState(null);
  const [vendingComplete, setVendingComplete] = useState(false);
  const [vendingItems, setVendingItems] = useState([]); // Store items being vended
  const [itemVendingStatus, setItemVendingStatus] = useState({}); // Track status per item

  const totalPrice = getTotalPrice();

  // Handle payment processing
  const handlePayment = async () => {
    if (cartItems.length === 0) return;

    // Block screensaver during payment and vending
    blockScreensaver();
    setIsProcessingPayment(true);
    setPaymentProgress(0);

    // Simulate 10 second payment processing
    // Throttle updates to reduce re-renders (update every 200ms, but only render every 500ms)
    let lastUpdate = 0;
    const paymentInterval = setInterval(() => {
      const now = Date.now();
      if (now - lastUpdate >= 500) { // Throttle to ~20 updates instead of 50
        lastUpdate = now;
        setPaymentProgress((prev) => {
          if (prev >= 100) {
            clearInterval(paymentInterval);
            return 100;
          }
          return Math.min(prev + 5, 100); // Update by 5% each time (20 updates total)
        });
      }
    }, 200);

    // After 10 seconds, process payment
    setTimeout(async () => {
      clearInterval(paymentInterval);
      setPaymentProgress(100);

      try {
        // Process payment for all items
        const productIds = cartItems.map((item) => item.id);
        
        // Send payment request for all items
        const result = await api.pay(productIds);
        console.log('Payment successful:', result);

        // Start vending (5 seconds)
        setIsProcessingPayment(false);
        setIsVending(true);
        setVendingProgress({ elapsedTime: 0 });
        
        // Store items for vending display
        const itemsToVend = cartItems.map(item => ({
          ...item,
          id: item.id
        }));
        setVendingItems(itemsToVend);
        
        // Initialize all items as "vending"
        const initialStatus = {};
        itemsToVend.forEach(item => {
          initialStatus[item.id] = 'vending';
        });
        setItemVendingStatus(initialStatus);

        // Simulate vending progress with individual item updates
        const vendingStartTime = Date.now();
        const totalItems = itemsToVend.length;
        const timePerItem = 5000 / totalItems; // Distribute 5 seconds across items
        
        // Use requestAnimationFrame for smoother updates and fewer re-renders
        let animationFrameId;
        const updateVendingProgress = () => {
          const elapsed = Date.now() - vendingStartTime;
          
          // Only update state if significant time has passed (throttle to ~10fps instead of 10fps)
          if (elapsed < 5000) {
            setVendingProgress(prev => {
              // Only update if elapsed time changed significantly (every 100ms)
              const prevElapsed = prev?.elapsedTime || 0;
              if (elapsed - prevElapsed >= 100) {
                return { elapsedTime: elapsed };
              }
              return prev;
            });
            
            // Update item status progressively (throttled)
            setItemVendingStatus(prev => {
              const updated = { ...prev };
              let hasChanges = false;
              itemsToVend.forEach((item, index) => {
                const itemStartTime = index * timePerItem;
                if (elapsed >= itemStartTime + timePerItem && prev[item.id] !== 'vended') {
                  updated[item.id] = 'vended';
                  hasChanges = true;
                }
              });
              return hasChanges ? updated : prev;
            });
            
            animationFrameId = requestAnimationFrame(updateVendingProgress);
          } else {
            // Final update
            setVendingProgress({ elapsedTime: 5000 });
            const allVended = {};
            itemsToVend.forEach(item => {
              allVended[item.id] = 'vended';
            });
            setItemVendingStatus(allVended);
            
            // Wait a moment to show all items as vended, then show success
            setTimeout(() => {
              setIsVending(false);
              setVendingComplete(true);
              // Clear cart after successful vending
              clearCart();
              // Unblock screensaver after vending is complete
              unblockScreensaver();
            }, 500);
          }
        };
        
        animationFrameId = requestAnimationFrame(updateVendingProgress);
      } catch (err) {
        console.error('Payment failed:', err);
        setIsProcessingPayment(false);
        // Unblock screensaver if payment fails
        unblockScreensaver();
        alert('Payment failed. Please try again.');
      }
    }, 10000);
  };

  // Connect to WebSocket for real-time updates
  useEffect(() => {
    if (!isVending) return;

    wsService.connect().catch((err) => {
      console.error('Failed to connect WebSocket:', err);
    });

    // Capture vendingItems in closure to avoid dependency issues
    const currentVendingItems = vendingItems;

    const unsubscribe = wsService.onStatusUpdate((message) => {
      if (message.type === 'vend-complete') {
        // Mark all items as vended
        const allVended = {};
        currentVendingItems.forEach(item => {
          allVended[item.id] = 'vended';
        });
        setItemVendingStatus(allVended);
        
        setTimeout(() => {
          setIsVending(false);
          setVendingComplete(true);
          clearCart();
          // Unblock screensaver after vending is complete
          unblockScreensaver();
        }, 500);
      } else if (message.type === 'status' && message.status === 'vending') {
        // Throttle updates to prevent excessive re-renders
        setVendingProgress(prev => {
          const newElapsed = message.elapsedTime || 0;
          const prevElapsed = prev?.elapsedTime || 0;
          // Only update if elapsed time changed significantly (every 100ms)
          if (newElapsed - prevElapsed >= 100) {
            return { elapsedTime: newElapsed };
          }
          return prev;
        });
        
        // Update item status based on elapsed time if we have vending items
        if (currentVendingItems.length > 0 && message.elapsedTime) {
          const totalItems = currentVendingItems.length;
          const timePerItem = 5000 / totalItems;
          
          setItemVendingStatus(prev => {
            const updated = { ...prev };
            let hasChanges = false;
            currentVendingItems.forEach((item, index) => {
              const itemStartTime = index * timePerItem;
              if (message.elapsedTime >= itemStartTime + timePerItem && prev[item.id] !== 'vended') {
                updated[item.id] = 'vended';
                hasChanges = true;
              }
            });
            return hasChanges ? updated : prev;
          });
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [isVending, vendingItems, clearCart, unblockScreensaver]);

  const handleBuyMore = () => {
    // Unblock screensaver when navigating away
    unblockScreensaver();
    navigate('/products');
  };

  // Unblock screensaver when component unmounts or when leaving vending complete state
  useEffect(() => {
    if (vendingComplete) {
      // Screensaver will be unblocked when user clicks "Buy More"
      // But also unblock if user navigates away
      return () => {
        unblockScreensaver();
      };
    }
  }, [vendingComplete, unblockScreensaver]);

  if (cartItems.length === 0) {
    return (
      <div className="cart-container">
        <h1 className="cart-title">Your Cart</h1>
        <div className="empty-cart">
          <p>Your cart is empty</p>
          <button onClick={() => navigate('/products')} className="continue-shopping-button">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  if (isProcessingPayment) {
    return (
      <div className="cart-container">
        <div className="payment-processing">
          <div className="payment-spinner"></div>
          <h2>Processing Payment...</h2>
          <div className="progress-bar-container">
            <div 
              className="progress-bar" 
              style={{ width: `${paymentProgress}%` }}
            ></div>
          </div>
          <p>{Math.round(paymentProgress)}%</p>
        </div>
      </div>
    );
  }

  if (isVending) {
    const progressPercent = vendingProgress 
      ? Math.round((vendingProgress.elapsedTime / 5000) * 100) 
      : 0;

    return (
      <div className="cart-container">
        <div className="vending-screen">
          <h2>Vending in Progress...</h2>
          <div className="vending-items-list">
            {vendingItems.map((item, index) => {
              const status = itemVendingStatus[item.id] || 'vending';
              return (
                <div key={item.id} className="vending-item">
                  <div className="vending-item-info">
                    <span className="vending-item-number">{index + 1}.</span>
                    <span className="vending-item-name">{item.name}</span>
                    {item.quantity > 1 && (
                      <span className="vending-item-quantity">(x{item.quantity})</span>
                    )}
                  </div>
                  <div className={`vending-item-status ${status}`}>
                    {status === 'vending' ? (
                      <>
                        <span className="vending-spinner-small"></span>
                        <span>Vending...</span>
                      </>
                    ) : (
                      <>
                        <span className="vended-check">✓</span>
                        <span>Vended</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="progress-bar-container">
            <div 
              className="progress-bar" 
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <p className="vending-progress-text">{progressPercent}%</p>
        </div>
      </div>
    );
  }

  if (vendingComplete) {
    return (
      <div className="cart-container">
        <div className="vending-success">
          <div className="success-icon">✓</div>
          <h2>VENDING DONE</h2>
          <p>Your items have been vended successfully!</p>
          <button onClick={handleBuyMore} className="buy-more-button">
            Buy More
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <h1 className="cart-title">Your Cart</h1>
      <div className="cart-items">
        {cartItems.map((item) => (
          <div key={item.id} className="cart-item">
            <div className="cart-item-image">
              <img
                src={
                  item.image_url && item.image_url.startsWith('http')
                    ? item.image_url
                    : `https://picsum.photos/200/200?random=${item.id}`
                }
                alt={item.name}
              />
            </div>
            <div className="cart-item-details">
              <h3>{item.name}</h3>
              <p className="cart-item-category">{item.category}</p>
              <p className="cart-item-price">₹{item.price.toFixed(2)}</p>
            </div>
            <div className="cart-item-controls">
              <button
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                className="quantity-button"
              >
                -
              </button>
              <span className="quantity">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                className="quantity-button"
              >
                +
              </button>
              <button
                onClick={() => removeFromCart(item.id)}
                className="remove-button"
              >
                Remove
              </button>
            </div>
            <div className="cart-item-total">
              ₹{(item.price * item.quantity).toFixed(2)}
            </div>
          </div>
        ))}
      </div>
      <div className="cart-summary">
        <div className="cart-total">
          <h2>Total: ₹{totalPrice.toFixed(2)}</h2>
        </div>
        <button onClick={handlePayment} className="pay-button">
          Proceed to Payment
        </button>
      </div>
    </div>
  );
}

export default Cart;

