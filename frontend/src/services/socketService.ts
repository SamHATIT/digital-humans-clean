import { LogEntry } from '../types';

type Listener = (data: any) => void;

class SocketService {
  private listeners: Record<string, Listener[]> = {};
  private mockInterval: any = null;
  private isConnected: boolean = false;

  connect(projectId: string) {
    if (this.isConnected) return;
    this.isConnected = true;
    console.log(`Socket connected to project ${projectId}`);

    // Real WebSocket implementation would go here
    // For now, this is a placeholder
  }

  disconnect() {
    this.isConnected = false;
    if (this.mockInterval) clearInterval(this.mockInterval);
    this.listeners = {};
    console.log('Socket disconnected');
  }

  on(event: string, callback: Listener) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: Listener) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
  }

  private emit(event: string, data: any) {
    if (!this.listeners[event]) return;
    this.listeners[event].forEach(callback => callback(data));
  }

  sendMessage(message: string) {
    console.log('Sending message:', message);
    // Real WebSocket send would go here
  }
}

export const socketService = new SocketService();
