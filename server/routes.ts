import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { websocketMessageSchema, type WebSocketMessage, type User } from "@shared/schema";

const userColors = ['#3b82f6', '#ec4899', '#22c55e', '#f59e0b', '#8b5cf6', '#ef4444'];

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server for real-time collaboration
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store WebSocket connections with user info
  const connections = new Map<WebSocket, User>();
  
  wss.on('connection', async (ws) => {
    console.log('New WebSocket connection');
    
    // Create a new user for this connection
    const userColor = userColors[Math.floor(Math.random() * userColors.length)];
    const userName = `User_${Math.random().toString(36).substr(2, 5)}`;
    
    try {
      const user = await storage.addUser({
        name: userName,
        color: userColor,
        isActive: true,
      });
      
      connections.set(ws, user);
      
      // Send initial canvas state to the new user
      const canvasState = await storage.getCanvasState();
      const initialMessage: WebSocketMessage = {
        type: 'canvas_state',
        data: canvasState,
      };
      ws.send(JSON.stringify(initialMessage));
      
      // Send current user list
      const users = await storage.getUsers();
      const userListMessage: WebSocketMessage = {
        type: 'user_list',
        data: users,
      };
      ws.send(JSON.stringify(userListMessage));
      
      // Broadcast user joined to all other clients
      const userJoinedMessage: WebSocketMessage = {
        type: 'user_joined',
        data: user,
      };
      broadcast(userJoinedMessage, ws);
      
    } catch (error) {
      console.error('Error creating user:', error);
      ws.close();
      return;
    }
    
    ws.on('message', async (data) => {
      try {
        const rawMessage = JSON.parse(data.toString());
        const message = websocketMessageSchema.parse(rawMessage);
        const user = connections.get(ws);
        
        if (!user) {
          console.error('Message from unknown user');
          return;
        }
        
        switch (message.type) {
          case 'pixel_update':
            await storage.updatePixel(message.data);
            // Broadcast pixel update to all clients
            broadcast({ ...message, userId: user.id });
            break;
            
          case 'clear_board':
            await storage.clearBoard();
            // Broadcast clear board to all clients
            broadcast({ type: 'clear_board', userId: user.id });
            break;
            
          default:
            console.log('Unknown message type:', message);
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    });
    
    ws.on('close', async () => {
      const user = connections.get(ws);
      if (user) {
        await storage.removeUser(user.id);
        connections.delete(ws);
        
        // Broadcast user left to all remaining clients
        const userLeftMessage: WebSocketMessage = {
          type: 'user_left',
          data: { userId: user.id },
        };
        broadcast(userLeftMessage);
      }
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });
  
  function broadcast(message: WebSocketMessage, excludeWs?: WebSocket) {
    const messageStr = JSON.stringify(message);
    connections.forEach((user, clientWs) => {
      if (clientWs !== excludeWs && clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(messageStr);
      }
    });
  }
  
  return httpServer;
}
