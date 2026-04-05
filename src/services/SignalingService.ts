/**
 * SecureM5 - Signaling Service
 *
 * WebSocket signaling with automatic reconnection, keepalive, and event dispatching
 * Mesh topology support: each client is a full participant, not just client-server
 */

import {SignalingMessage, SignalingPayload} from '../types';
import {RECONNECT_INTERVAL, MAX_RECONNECT_ATTEMPTS} from '../utils/constants';
import {isValidWebSocketUrl} from '../utils/helpers';

export type SignalingEvent = 'message' | 'open' | 'close' | 'error' | 'reconnect';

export interface SignalingListener {
  event: SignalingEvent;
  callback: (...args: any[]) => void;
}

export type ConnectionState = 'disconnected' | 'connecting' | 'connected';

export class SignalingService {
  private ws: WebSocket | null = null;
  private url: string = '';
  private state: ConnectionState = 'disconnected';
  private listeners: Map<SignalingEvent, Set<(...args: any[]) => void>> = new Map();

  // Reconnection state
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private isManualDisconnect = false;

  // Keep-alive
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private pingInterval = 30000;

  constructor() {
    this.initListeners();
  }

  private initListeners(): void {
    this.listeners.set('message', new Set());
    this.listeners.set('open', new Set());
    this.listeners.set('close', new Set());
    this.listeners.set('error', new Set());
    this.listeners.set('reconnect', new Set());
  }

  /**
   * Connect to the signaling server
   */
  async connect(serverUrl: string): Promise<void> {
    if (!isValidWebSocketUrl(serverUrl)) {
      throw new Error(`Invalid signaling server URL: ${serverUrl}. Must be ws:// or wss://`);
    }

    if (this.ws && (this.state === 'connected' || this.state === 'connecting')) {
      console.log('[SignalingService] Already connecting or connected');
      return;
    }

    this.url = serverUrl;
    this.isManualDisconnect = false;

    return this.establishConnection();
  }

  private establishConnection(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.state = 'connecting';
        const ws = new WebSocket(this.url);

        ws.onopen = () => {
          console.log('[SignalingService] Connected to signaling server');
          this.ws = ws;
          this.state = 'connected';
          this.reconnectAttempts = 0;

          // Start keep-alive
          this.startKeepAlive();

          this.emit('open');
          resolve();
        };

        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data) as SignalingMessage;
            this.emit('message', message);
          } catch (error) {
            console.error('[SignalingService] Failed to parse message:', error);
          }
        };

        ws.onerror = (error) => {
          console.error('[SignalingService] WebSocket error:', error);
          this.emit('error', error);

          if (this.state === 'connecting') {
            reject(new Error('WebSocket connection failed'));
          }
        };

        ws.onclose = (event) => {
          console.log(
            `[SignalingService] Connection closed (code: ${event.code}, reason: ${event.reason})`,
          );
          this.ws = null;
          this.state = 'disconnected';
          this.stopKeepAlive();

          if (!this.isManualDisconnect) {
            this.scheduleReconnect();
          }

          this.emit('close', event.reason || 'Connection closed');
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Disconnect from the signaling server
   */
  disconnect(): void {
    this.isManualDisconnect = true;
    this.stopKeepAlive();
    this.clearReconnectTimer();

    if (this.ws) {
      this.ws.close(1000, 'Manual disconnect');
      this.ws = null;
    }

    this.state = 'disconnected';
    console.log('[SignalingService] Disconnected from signaling server');
  }

  /**
   * Send a signaling message
   */
  send(message: SignalingMessage): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('[SignalingService] Cannot send - not connected');
      return false;
    }

    try {
      this.ws.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('[SignalingService] Failed to send message:', error);
      return false;
    }
  }

  /**
   * Send a JSON message to the signaling server
   */
  sendPayload(payload: SignalingPayload): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('[SignalingService] Cannot send payload - not connected');
      return false;
    }

    try {
      this.ws.send(JSON.stringify(payload));
      return true;
    } catch (error) {
      console.error('[SignalingService] Failed to send:', error);
      return false;
    }
  }

  // ==================== Event System ====================

  on(event: SignalingEvent, callback: (...args: any[]) => void): void {
    const set = this.listeners.get(event);
    if (set) {
      set.add(callback);
    }
  }

  off(event: SignalingEvent, callback: (...args: any[]) => void): void {
    const set = this.listeners.get(event);
    if (set) {
      set.delete(callback);
    }
  }

  private emit(event: SignalingEvent, ...args: any[]): void {
    const set = this.listeners.get(event);
    if (set) {
      set.forEach(cb => cb(...args));
    }
  }

  // ==================== Reconnection ====================

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      console.error('[SignalingService] Max reconnection attempts reached');
      this.emit('error', 'Max reconnection attempts reached');
      return;
    }

    const delay = RECONNECT_INTERVAL * Math.pow(2, this.reconnectAttempts);
    this.reconnectAttempts++;

    console.log(
      `[SignalingService] Scheduling reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`,
    );

    this.emit('reconnect', {attempt: this.reconnectAttempts, delay});

    this.reconnectTimer = setTimeout(() => {
      this.establishConnection().catch(err => {
        console.error('[SignalingService] Reconnect failed:', err);
      });
    }, delay);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  // ==================== Keep-Alive ====================

  private startKeepAlive(): void {
    this.stopKeepAlive();

    this.pingTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        try {
          this.ws.send(JSON.stringify({type: 'ping', timestamp: Date.now()}));
        } catch (error) {
          console.warn('[SignalingService] Keep-alive failed:', error);
        }
      }
    }, this.pingInterval);
  }

  private stopKeepAlive(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  // ==================== State ====================

  getState(): ConnectionState {
    return this.state;
  }

  isConnected(): boolean {
    return this.state === 'connected';
  }

  getReconnectAttempts(): number {
    return this.reconnectAttempts;
  }
}

let instance: SignalingService | null = null;

export function getSignalingService(): SignalingService {
  if (!instance) {
    instance = new SignalingService();
  }
  return instance;
}

export function resetSignalingService(): void {
  if (instance) {
    instance.disconnect();
    instance = null;
  }
}
