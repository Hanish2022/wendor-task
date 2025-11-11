import { useState, useEffect, useRef, useCallback } from 'react';
import { api } from '../services/api';
import { useScreensaver } from '../context/ScreensaverContext';
import './Screensaver.css';

function Screensaver() {
  const [isActive, setIsActive] = useState(false);
  const [adProduct, setAdProduct] = useState(null);
  const timeoutRef = useRef(null);
  const { isBlocked } = useScreensaver();

  const resetTimer = useCallback(() => {
    // Don't start timer if screensaver is blocked (payment/vending in progress)
    if (isBlocked) {
      return;
    }

    // Clear existing timer
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Hide screensaver if it's active
    setIsActive(false);

    // Set new timer for 20 seconds (20000ms)
    // For testing, temporarily set to 3 seconds (3000ms)
    timeoutRef.current = setTimeout(() => {
      // Check again before showing (in case it was blocked during the timeout)
      if (!isBlocked) {
        setIsActive(true);
      }
    }, 20000); // Change back to 20000 for production
  }, [isBlocked]);

  // Fetch the CHICKEN & CHICKPEA SALAD product for ad
  useEffect(() => {
    const fetchAdProduct = async () => {
      try {
        const products = await api.getProducts();
        const chickenSalad = products.find(
          product => product.name && product.name.toUpperCase().includes('CHICKEN') && 
          product.name.toUpperCase().includes('CHICKPEA')
        );
        if (chickenSalad) {
          setAdProduct(chickenSalad);
        }
      } catch (error) {
        console.error('Error fetching ad product:', error);
      }
    };
    fetchAdProduct();
  }, []);

  useEffect(() => {
    // If screensaver is blocked, hide it and don't start timer
    if (isBlocked) {
      setIsActive(false);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      return;
    }

    // Initial timer
    resetTimer();

    // Event listeners for user activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    events.forEach(event => {
      window.addEventListener(event, resetTimer, true);
    });

    // Cleanup
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      events.forEach(event => {
        window.removeEventListener(event, resetTimer, true);
      });
    };
  }, [resetTimer, isBlocked]);

  const handleClick = () => {
    resetTimer();
  };

  if (!isActive) {
    return null;
  }

  return (
    <div className="screensaver" onClick={handleClick}>
      <div className="screensaver-content">
        {adProduct ? (
          <div className="screensaver-ad">
            <div className="ad-badge">Featured</div>
            <div className="ad-image-container">
              <img 
                src={adProduct.image_url || adProduct.image} 
                alt={adProduct.name}
                className="ad-image"
              />
            </div>
            <div className="ad-info">
              <h2 className="ad-title">{adProduct.name}</h2>
              <p className="ad-price">₹{adProduct.price?.toFixed(2) || '0.00'}</p>
              <p className="ad-tagline">Fresh • Healthy • Delicious</p>
            </div>
            <p className="screensaver-hint">Touch anywhere to continue</p>
          </div>
        ) : (
          <div className="screensaver-logo">
            <h1>Green Fridge Co.</h1>
            <p>Touch anywhere to continue</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Screensaver;

