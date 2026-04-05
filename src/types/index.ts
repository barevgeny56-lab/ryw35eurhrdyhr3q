/**
 * SecureM5 - Core TypeScript Types
 *
 * Centralized type definitions for the entire application
 */

// ============ Device & Identity ============

export interface DeviceInfo {
  id: string;
  name: string;
  platform: 'ios' | 'android';
  createdAt: number;
}

export interface LocalDevice extends DeviceInfo {
  isLocal: true;
}

// ============ Room & Session ============

export type RoomRole = 'creator' | 'participant';

export interface Room {
  code: string;
  createdAt: number;
  creatorId: string;
  participants: Participant[];
  meshTopology: boolean;
}

export interface Participant {
  id: string;
  deviceName: string;
  role: RoomRole;
  joinedAt: number;
  streams: StreamInfo[];
}

export interface StreamInfo {
  type: 'video' | 'audio';
  trackId: string;
  label: string;
  direction: 'send' | 'recv';
  createdAt: number;
}

// ============ WebRTC ============

export type ICETransportPolicy = 'all' | 'relay';
export type RTCPeerConnectionState =
  | 'new'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'failed'
  | 'closed'
  | 'ice-checking';

export interface WebRTCConfiguration {
  iceServers: RTCIceServer[];
  iceTransportPolicy?: ICETransportPolicy;
}

export interface RTCIceServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}

export interface PeerConnection {
  id: string;
  pc: RTCPeerConnection;
  remoteDeviceId: string;
  remoteDeviceName: string;
  state: RTCPeerConnectionState;
  iceConnectionState: RTCIceConnectionState;
  createdLocalDescription?: RTCSessionDescriptionInit;
}

// ============ Signaling Protocol ============

export type SignalingMessageType =
  | 'room:create'
  | 'room:join'
  | 'room:leave'
  | 'room: participants'
  | 'webrtc:offer'
  | 'webrtc:answer'
  | 'webrtc:ice-candidate'
  | 'webrtc:close'
  | 'error'
  | 'pong';

export interface SignalingMessage {
  type: SignalingMessageType;
  payload: SignalingPayload;
  timestamp: number;
  sender?: string;
}

export interface SignalingPayload {
  roomCode?: string;
  deviceId?: string;
  deviceName?: string;
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
  participants?: Participant[];
  errorCode?: string;
  errorMessage?: string;
}

// ============ Storage ============

export interface AppSettings {
  signalingServerUrl: string;
  iceServers: RTCIceServer[];
  localDeviceName: string;
  theme: 'light' | 'dark' | 'system';
  autoReconnect: boolean;
  statsCollection: boolean;
}

export interface ConnectionHistory {
  roomCode: string;
  joinedAt: number;
  leftAt: number;
  participantCount: number;
  success: boolean;
}

// ============ Navigation ============

export type RootStackParamList = {
  MainTabs: undefined;
  CreateRoom: undefined;
  JoinRoom: undefined;
  RoomDetails: { roomCode: string };
};

export type MainTabParamList = {
  Home: undefined;
  Network: undefined;
  Stats: undefined;
  Settings: undefined;
};

export type RoomStackParamList = {
  Room: { roomCode: string; isCreator: boolean };
};

// ============ UI State ============

export interface ConnectionStats {
  bytesSent: number;
  bytesReceived: number;
  packetsLost: number;
  roundTripTime: number;
  availableOutgoingBitrate: number;
  availableIncomingBitrate: number;
}

export interface UIError {
  code: string;
  message: string;
  context?: string;
  timestamp: number;
}

// ============ Utility Types ============

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;

export type Constructor<T> = new (...args: any[]) => T;
