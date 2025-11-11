import { getProductById } from '../data/productsData.js';
import { vmcClient } from '../websocket/vmcManager.js';
import { broadcastToClients } from '../websocket/frontendWS.js';

export const processPayment = async (req, res) => {
  try {
    const { productIds } = req.body; // Accept array of product IDs

    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({ error: 'Product IDs array is required' });
    }

    // Validate all products exist
    const products = productIds.map(id => getProductById(id)).filter(Boolean);
    if (products.length !== productIds.length) {
      return res.status(404).json({ error: 'One or more products not found' });
    }

    // Calculate total amount
    const totalAmount = products.reduce((sum, product) => sum + product.price, 0);

    // Mock payment processing
    const paymentResult = {
      success: true,
      transactionId: `TXN-${Date.now()}`,
      productIds: productIds,
      products: products.map(p => ({ id: p.id, name: p.name, price: p.price })),
      amount: totalAmount,
      timestamp: new Date().toISOString()
    };

    // Send vend request to VMC with all product IDs
    const vendMessage = {
      type: 'vend',
      items: productIds
    };

    const sent = vmcClient.send(vendMessage);
    
    if (!sent) {
      return res.status(503).json({ 
        error: 'Vending machine controller unavailable',
        payment: paymentResult
      });
    }

    // Return payment success immediately
    res.json({
      success: true,
      message: 'Payment processed successfully',
      payment: paymentResult,
      vending: {
        started: true,
        estimatedTime: 5000
      }
    });
  } catch (error) {
    console.error('Error processing payment:', error);
    res.status(500).json({ error: 'Failed to process payment' });
  }
};

