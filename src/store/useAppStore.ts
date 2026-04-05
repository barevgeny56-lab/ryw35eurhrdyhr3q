/**
 * SecureM5 - Zustand Store
 *
 * Centralized application state with immutable updates
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  DeviceInfo,
  AppSettings,
  Room,
  Participant,
  ConnectionStats,
  UIError,
  RootStackParamList,
  MainTabParamList,
  RoomRole,
} from '../types';

// ============ Store State ============

interface AppState {
  // Device
  localDevice: DeviceInfo | null;

  // Settings
  settings: AppSettings;

  // Room
  currentRoom: Room | null;
  participants: Participant[];

  // Connection
  connectionStats: Map<string, ConnectionStats>;
  isConnected: boolean;

  // UI
  errors: UIError[];
  isLoading: boolean;

  // Navigation
  navigationState: {
    currentScreen: keyof RootStackParamList;
    previousScreen?: keyof RootStackParamList;
  };
}

// ============ Store Actions ============

interface AppActions {
  // Device
  setLocalDevice: (device: DeviceInfo) => void;

  // Settings
  updateSettings: (settings: Partial<AppSettings>) => void;
  resetSettings: () => void;

  // Room
  setCurrentRoom: (room: Room | null) => void;
  clearCurrentRoom: () => void;
  addParticipant: (participant: Participant) => void;
  removeParticipant: (deviceId: string) => void;
  updateParticipant: (deviceId: string, updates: Partial<Participant>) => void;
  clearParticipants: () => void;

  // Connection
  setConnectionStats: (peerId: string, stats: ConnectionStats) => void;
  clearConnectionStats: () => void;
  setIsConnected: (connected: boolean) => void;

  // UI
  addError: (error: Omit<UIError, 'timestamp'>) => void;
  clearError: (code: string) => void;
  clearAllErrors: () => void;
  setLoading: (loading: boolean) => void;

  // Navigation
  setCurrentScreen: (screen: keyof RootStackParamList) => void;
  goBack: () => void;
}

// ============ Derived State ============

interface AppDerived {
  participantCount: number;
  connectedPeerCount: number;
  hasActiveRoom: boolean;
  sortedParticipants: Participant[];
}

// ============ Store Definition ============

type AppStore = AppState & AppActions & AppDerived;

const DEFAULT_SETTINGS: AppSettings = {
  signalingServerUrl: 'ws://192.168.1.100:3001',
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
  localDeviceName: '',
  theme: 'system',
  autoReconnect: true,
  statsCollection: true,
};

const initialState: AppState = {
  localDevice: null,
  settings: DEFAULT_SETTINGS,
  currentRoom: null,
  participants: [],
  connectionStats: new Map(),
  isConnected: false,
  errors: [],
  isLoading: false,
  navigationState: {
    currentScreen: 'MainTabs',
  },
};

// ============ Helper Functions ============

function generateDeviceId(): string {
  return `device_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// ============ Store Implementation ============

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      // ============ Device Actions ============

      setLocalDevice: (device) =>
        set((state) => ({
          localDevice: device,
          settings: {
            ...state.settings,
            localDeviceName: device.name,
          },
        })),

      // ============ Settings Actions ============

      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      resetSettings: () =>
        set({
          settings: DEFAULT_SETTINGS,
        }),

      // ============ Room Actions ============

      setCurrentRoom: (room) =>
        set(() => ({
          currentRoom: room,
          participants: room ? room.participants : [],
        })),

      clearCurrentRoom: () =>
        set(() => ({
          currentRoom: null,
          participants: [],
          connectionStats: new Map(),
        })),

      addParticipant: (participant) =>
        set((state) => {
          const exists = state.participants.find((p) => p.id === participant.id);
          if (exists) {
            return {
              participants: state.participants.map((p) =>
                p.id === participant.id ? participant : p,
              ),
            };
          }
          return {
            participants: [...state.participants, participant],
          };
        }),

      removeParticipant: (deviceId) =>
        set((state) => ({
          participants: state.participants.filter((p) => p.id !== deviceId),
        })),

      updateParticipant: (deviceId, updates) =>
        set((state) => ({
          participants: state.participants.map((p) =>
            p.id === deviceId ? { ...p, ...updates } : p,
          ),
        })),

      clearParticipants: () =>
        set(() => ({
          participants: [],
        })),

      // ============ Connection Actions ============

      setConnectionStats: (peerId, stats) =>
        set((state) => {
          const newStats = new Map(state.connectionStats);
          newStats.set(peerId, stats);
          return { connectionStats: newStats };
        }),

      clearConnectionStats: () =>
        set(() => ({
          connectionStats: new Map(),
        })),

      setIsConnected: (connected) =>
        set(() => ({
          isConnected: connected,
        })),

      // ============ UI Actions ============

      addError: (error) =>
        set((state) => ({
          errors: [
            ...state.errors,
            {
              ...error,
              timestamp: Date.now(),
            },
          ],
        })),

      clearError: (code) =>
        set((state) => ({
          errors: state.errors.filter((e) => e.code !== code),
        })),

      clearAllErrors: () =>
        set(() => ({
          errors: [],
        })),

      setLoading: (loading) =>
        set(() => ({
          isLoading: loading,
        })),

      // ============ Navigation Actions ============

      setCurrentScreen: (screen) =>
        set((state) => ({
          navigationState: {
            currentScreen: screen,
            previousScreen: state.navigationState.currentScreen,
          },
        })),

      goBack: () =>
        set((state) => {
          const previous = state.navigationState.previousScreen || 'MainTabs';
          return {
            navigationState: {
              currentScreen: previous,
              previousScreen: state.navigationState.currentScreen,
            },
          };
        }),
    }),
    {
      name: 'securem5-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        settings: state.settings,
        localDevice: state.localDevice,
      }),
    }
  ),
);

// ============ Derived State Getters ============

export const useAppStoreDerived = () => {
  const participantCount = useAppStore((state) => state.participants.length);
  const connectedPeerCount = useAppStore((state) =>
    state.participants.filter((p) =>
      p.streams.some((s) => s.direction === 'recv' && s.type === 'video'),
    ).length,
  );
  const hasActiveRoom = useAppStore((state) => state.currentRoom !== null);
  const sortedParticipants = useAppStore((state) =>
    [...state.participants].sort((a, b) => b.joinedAt - a.joinedAt),
  );

  return {
    participantCount,
    connectedPeerCount,
    hasActiveRoom,
    sortedParticipants,
  };
};

// ============ Factory Functions ============

export function createDeviceInfo(platform: 'ios' | 'android'): DeviceInfo {
  return {
    id: generateDeviceId(),
    name: `Device-${Math.floor(Math.random() * 10000)}`,
    platform,
    createdAt: Date.now(),
  };
}

export function createRoom(creatorId: string, isCreator: boolean = true): Room {
  return {
    code: generateRoomCode(),
    createdAt: Date.now(),
    creatorId,
    participants: [],
    meshTopology: true,
  };
}

export function createParticipant(
  deviceInfo: DeviceInfo,
  role: RoomRole,
): Participant {
  return {
    id: deviceInfo.id,
    deviceName: deviceInfo.name,
    role,
    joinedAt: Date.now(),
    streams: [],
  };
}

export function createConnectionStats(): ConnectionStats {
  return {
    bytesSent: 0,
    bytesReceived: 0,
    packetsLost: 0,
    roundTripTime: 0,
    availableOutgoingBitrate: 0,
    availableIncomingBitrate: 0,
  };
}
