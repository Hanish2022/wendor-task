import { WebSocketServer } from 'ws';

let wss = null;

export function initializeFrontendWS(server) {
  wss = new WebSocketServer({ 
    server,
    path: '/ws'
  });

  wss.on('connection', (ws, req) => {
    console.log('Frontend WebSocket client connected');
    
    // Send welcome message
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'Connected to backend WebSocket server'
    }));

    ws.on('close', () => {
      console.log('Frontend WebSocket client disconnected');
    });

    ws.on('error', (error) => {
      console.error('Frontend WebSocket error:', error);
    });
  });

  console.log('Frontend WebSocket server initialized on /ws');
}

export function broadcastToClients(data) {
  if (!wss) return;

  const message = JSON.stringify(data);
  let clientCount = 0;

  wss.clients.forEach((client) => {
    if (client.readyState === 1) { // WebSocket.OPEN
      client.send(message);
      clientCount++;
    }
  });

  if (clientCount > 0) {
    console.log(`Broadcasted to ${clientCount} frontend client(s):`, data.type);
  }
}

