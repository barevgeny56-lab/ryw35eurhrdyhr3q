/**
 * SecureM5 - Storage Service
 *
 * AsyncStorage wrapper with typed getters/setters and migration support
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {STORAGE_KEYS, AppSettings, RTCIceServer} from '../types';

const STORAGE_PREFIX = 'securem5_';

export class StorageService {
  private static instance: StorageService;
  private initialized = false;

  private constructor() {}

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  /**
   * Initialize storage (call at app startup)
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Ensure defaults are set if not present
      await this.ensureDefaults();
      this.initialized = true;
    } catch (error) {
      console.error('[StorageService] Initialization failed:', error);
      throw error;
    }
  }

  private async ensureDefaults(): Promise<void> {
    const settings = await this.getSettings();

    if (!settings.signalingServerUrl) {
      await this.setSignalingServerUrl('ws://localhost:3001');
    }

    if (!settings.iceServers || settings.iceServers.length === 0) {
      await this.setIceServers([
        {urls: 'stun:stun.l.google.com:19302'},
      ]);
    }

    if (!settings.localDeviceName) {
      await this.setLocalDeviceName(`Device-${Date.now().toString(36).slice(-4)}`);
    }
  }

  // ==================== App Settings ====================

  async getSettings(): Promise<AppSettings> {
    try {
      const [
        signalingServerUrl,
        iceServers,
        localDeviceName,
        theme,
        autoReconnect,
        statsCollection,
      ] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.SIGNALING_SERVER_URL),
        AsyncStorage.getItem(STORAGE_KEYS.ICE_SERVERS),
        AsyncStorage.getItem(STORAGE_KEYS.LOCAL_DEVICE_NAME),
        AsyncStorage.getItem(STORAGE_KEYS.THEME),
        AsyncStorage.getItem(STORAGE_KEYS.AUTO_RECONNECT),
        AsyncStorage.getItem(STORAGE_KEYS.CONNECTION_HISTORY),
      ]);

      return {
        signalingServerUrl: signalingServerUrl ?? 'ws://localhost:3001',
        iceServers: iceServers ? JSON.parse(iceServers) : [{urls: 'stun:stun.l.google.com:19302'}],
        localDeviceName: localDeviceName ?? `Device-${Date.now().toString(36).slice(-4)}`,
        theme: (theme as AppSettings['theme']) ?? 'system',
        autoReconnect: autoReconnect !== 'false',
        statsCollection: statsCollection !== 'false',
      };
    } catch (error) {
      console.error('[StorageService] Failed to get settings:', error);
      throw error;
    }
  }

  async setSignalingServerUrl(url: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.SIGNALING_SERVER_URL, url);
  }

  async setIceServers(servers: RTCIceServer[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.ICE_SERVERS, JSON.stringify(servers));
  }

  async setLocalDeviceName(name: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.LOCAL_DEVICE_NAME, name);
  }

  async setTheme(theme: AppSettings['theme']): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.THEME, theme);
  }

  async setAutoReconnect(enabled: boolean): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.AUTO_RECONNECT, String(enabled));
  }

  async setStatsCollection(enabled: boolean): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.STATS_COLLECTION, String(enabled));
  }

  // ==================== Connection History ====================

  async getConnectionHistory(): Promise<ConnectionHistoryEntry[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CONNECTION_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('[StorageService] Failed to get connection history:', error);
      return [];
    }
  }

  async addConnectionHistory(entry: Omit<ConnectionHistoryEntry, 'id'>): Promise<void> {
    try {
      const history = await this.getConnectionHistory();
      const newEntry: ConnectionHistoryEntry = {
        ...entry,
        id: Date.now().toString(36),
      };

      // Add to beginning and keep last 50 entries
      history.unshift(newEntry);
      const trimmed = history.slice(0, 50);

      await AsyncStorage.setItem(STORAGE_KEYS.CONNECTION_HISTORY, JSON.stringify(trimmed));
    } catch (error) {
      console.error('[StorageService] Failed to add connection history:', error);
    }
  }

  async clearConnectionHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.CONNECTION_HISTORY);
    } catch (error) {
      console.error('[StorageService] Failed to clear connection history:', error);
    }
  }

  // ==================== Generic Storage ====================

  async getItem(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error(`[StorageService] Failed to get item ${key}:`, error);
      return null;
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.error(`[StorageService] Failed to set item ${key}:`, error);
      throw error;
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`[StorageService] Failed to remove item ${key}:`, error);
    }
  }

  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
      this.initialized = false;
      await this.ensureDefaults();
    } catch (error) {
      console.error('[StorageService] Failed to clear storage:', error);
      throw error;
    }
  }
}

export interface ConnectionHistoryEntry {
  id: string;
  roomCode: string;
  joinedAt: number;
  leftAt: number;
  participantCount: number;
  success: boolean;
}

export default StorageService.getInstance();
