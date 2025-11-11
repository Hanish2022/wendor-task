import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import { createServer } from 'http';
import productsRoutes from './routes/productsRoutes.js';
import payRoutes from './routes/payRoutes.js';
import { initializeFrontendWS } from './websocket/frontendWS.js';
import { initializeVMC } from './websocket/vmcManager.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Create HTTP server for WebSocket support
const server = createServer(app);

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// API Routes
app.use('/api/products', productsRoutes);
app.use('/api/pay', payRoutes);

// Hello route
app.get('/hello', (req, res) => {
  res.json({
    message: 'Hello from Wendor Backend!',
    timestamp: new Date().toISOString()
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Wendor Backend',
    timestamp: new Date().toISOString()
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Wendor Backend API',
    version: '1.0.0',
    endpoints: {
      hello: '/hello',
      health: '/health',
      products: '/api/products',
      pay: 'POST /api/pay'
    }
  });
});

// Initialize WebSocket servers
initializeFrontendWS(server);
initializeVMC();

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket server ready at ws://localhost:${PORT}/ws`);
});
