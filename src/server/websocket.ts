// WebSocket server for live data streaming
import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { liveDataService } from '../services/liveDataService';
import { env } from '../lib/env';

interface ClientConnection {
  ws: WebSocket;
  id: string;
  subscriptions: Set<string>;
  lastPing: Date;
}

export class AfroRiskWebSocketServer {
  private wss: WebSocketServer;
  private clients = new Map<string, ClientConnection>();
  private intervals = new Map<string, NodeJS.Timeout>();

  constructor(server: Server) {
    this.wss = new WebSocketServer({ 
      server, 
      path: '/ws',
      clientTracking: true 
    });
    
    this.setupWebSocketServer();
    this.startDataStreams();
  }

  private setupWebSocketServer() {
    this.wss.on('connection', (ws, req) => {
      const clientId = this.generateClientId();
      const client: ClientConnection = {
        ws,
        id: clientId,
        subscriptions: new Set(),
        lastPing: new Date()
      };
      
      this.clients.set(clientId, client);
      console.log(`WebSocket client connected: ${clientId}. Total clients: ${this.clients.size}`);
      
      // Send initial connection message with data source status
      this.sendToClient(clientId, {
        type: 'connection',
        clientId,
        timestamp: new Date().toISOString(),
        dataStatus: liveDataService.getStatus()
      });

      // Handle incoming messages
      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());
          this.handleClientMessage(clientId, message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      });

      // Handle client disconnect
      ws.on('close', () => {
        this.clients.delete(clientId);
        console.log(`WebSocket client disconnected: ${clientId}. Total clients: ${this.clients.size}`);
      });

      // Handle errors
      ws.on('error', (error) => {
        console.error(`WebSocket error for client ${clientId}:`, error);
        this.clients.delete(clientId);
      });

      // Setup heartbeat
      ws.on('pong', () => {
        if (this.clients.has(clientId)) {
          this.clients.get(clientId)!.lastPing = new Date();
        }
      });
    });

    // Cleanup dead connections periodically
    setInterval(() => {
      this.cleanupDeadConnections();
    }, 30000);
  }

  private handleClientMessage(clientId: string, message: any) {
    const client = this.clients.get(clientId);
    if (!client) return;

    switch (message.type) {
      case 'subscribe':
        if (message.channels && Array.isArray(message.channels)) {
          message.channels.forEach((channel: string) => {
            client.subscriptions.add(channel);
          });
          console.log(`Client ${clientId} subscribed to: ${message.channels.join(', ')}`);
        }
        break;
        
      case 'unsubscribe':
        if (message.channels && Array.isArray(message.channels)) {
          message.channels.forEach((channel: string) => {
            client.subscriptions.delete(channel);
          });
          console.log(`Client ${clientId} unsubscribed from: ${message.channels.join(', ')}`);
        }
        break;
        
      case 'ping':
        this.sendToClient(clientId, { type: 'pong', timestamp: new Date().toISOString() });
        break;
        
      default:
        console.log(`Unknown message type from client ${clientId}:`, message.type);
    }
  }

  private startDataStreams() {
    // FX rates stream (every 30 seconds)
    this.intervals.set('fx', setInterval(() => {
      const update = liveDataService.generateLiveUpdate('fx');
      this.broadcast('fx', update);
    }, 30000));

    // Risk metrics stream (every 5 minutes)
    this.intervals.set('risk', setInterval(() => {
      const update = liveDataService.generateLiveUpdate('risk');
      this.broadcast('risk', update);
    }, 300000));

    // News stream (every 2 minutes)
    this.intervals.set('news', setInterval(() => {
      const update = liveDataService.generateLiveUpdate('news');
      this.broadcast('news', update);
    }, 120000));

    // Market summary (every 10 minutes)
    this.intervals.set('market', setInterval(() => {
      const update = {
        type: 'market_summary',
        timestamp: new Date().toISOString(),
        data: {
          totalProjects: Math.floor(Math.random() * 50) + 200,
          activeFunding: `$${(Math.random() * 5 + 10).toFixed(1)}B`,
          riskIndex: (Math.random() * 2 + 6).toFixed(1),
          topPerformer: ['Nigeria', 'Kenya', 'Ghana', 'Rwanda'][Math.floor(Math.random() * 4)]
        }
      };
      this.broadcast('market', update);
    }, 600000));

    console.log('WebSocket data streams started');
  }

  private broadcast(channel: string, data: any) {
    const message = JSON.stringify(data);
    let sentCount = 0;

    this.clients.forEach((client) => {
      if (client.subscriptions.has(channel) && client.ws.readyState === WebSocket.OPEN) {
        try {
          client.ws.send(message);
          sentCount++;
        } catch (error) {
          console.error(`Error sending to client ${client.id}:`, error);
          this.clients.delete(client.id);
        }
      }
    });

    if (sentCount > 0 && env.NODE_ENV === 'development') {
      console.log(`Broadcast ${channel} to ${sentCount} clients`);
    }
  }

  private sendToClient(clientId: string, data: any) {
    const client = this.clients.get(clientId);
    if (client && client.ws.readyState === WebSocket.OPEN) {
      try {
        client.ws.send(JSON.stringify(data));
      } catch (error) {
        console.error(`Error sending to client ${clientId}:`, error);
        this.clients.delete(clientId);
      }
    }
  }

  private cleanupDeadConnections() {
    const now = new Date();
    const timeout = 60000; // 1 minute timeout

    this.clients.forEach((client, clientId) => {
      if (client.ws.readyState !== WebSocket.OPEN || 
          now.getTime() - client.lastPing.getTime() > timeout) {
        console.log(`Cleaning up dead connection: ${clientId}`);
        this.clients.delete(clientId);
        
        if (client.ws.readyState === WebSocket.OPEN) {
          client.ws.terminate();
        }
      } else {
        // Send ping to check if client is alive
        client.ws.ping();
      }
    });
  }

  private generateClientId(): string {
    return `client_${Date.now()}_${Math.random().toString(36).substring(2)}`;
  }

  // Public methods for external use
  public getConnectedClients(): number {
    return this.clients.size;
  }

  public getClientSubscriptions(): Record<string, string[]> {
    const subscriptions: Record<string, string[]> = {};
    this.clients.forEach((client, clientId) => {
      subscriptions[clientId] = Array.from(client.subscriptions);
    });
    return subscriptions;
  }

  public shutdown() {
    // Clear all intervals
    this.intervals.forEach((interval) => {
      clearInterval(interval);
    });
    this.intervals.clear();

    // Close all client connections
    this.clients.forEach((client) => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.terminate();
      }
    });
    this.clients.clear();

    // Close WebSocket server
    this.wss.close(() => {
      console.log('WebSocket server closed');
    });
  }
}

export default AfroRiskWebSocketServer;