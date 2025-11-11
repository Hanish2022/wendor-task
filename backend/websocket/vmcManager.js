import VMCClient from './vmcClient.js';
import { broadcastToClients } from './frontendWS.js';

const VMC_URL = process.env.VMC_WS_URL || 'ws://localhost:3002';

// Create VMC client instance
export const vmcClient = new VMCClient(VMC_URL);

// Set up message handlers
vmcClient.onMessage('vend-response', (message) => {
  console.log('VMC vend-response:', message);
  // Forward to frontend clients
  broadcastToClients({
    type: 'vend-response',
    ...message
  });
});

vmcClient.onMessage('status', (message) => {
  console.log('VMC status update:', message);
  // Forward status updates to frontend
  broadcastToClients({
    type: 'vmc-status',
    ...message
  });
});

vmcClient.onMessage('vend-complete', (message) => {
  console.log('VMC vend-complete:', message);
  // Forward completion to frontend
  broadcastToClients({
    type: 'vend-complete',
    ...message
  });
});

// Initialize connection
export function initializeVMC() {
  vmcClient.connect().catch((error) => {
    console.error('Failed to connect to VMC:', error);
  });
}

