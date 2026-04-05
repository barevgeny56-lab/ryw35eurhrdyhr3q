/**
 * SecureM5 - Application Constants
 */

export const APP_NAME = 'SecureM5';
export const APP_VERSION = '0.1.0';

export const SIGNALING_TIMEOUT = 15000;
export const RECONNECT_INTERVAL = 3000;
export const MAX_RECONNECT_ATTEMPTS = 10;
export const ICE_CONNECTION_TIMEOUT = 30000;

export const DEFAULT_ICE_SERVERS = [
  {
    urls: 'stun:stun.l.google.com:19302',
  },
  {
    urls: 'stun:stun1.l.google.com:19302',
  },
  {
    urls: 'stun:stun2.l.google.com:19302',
  },
];

export const ROOM_CODE_LENGTH = 6;
export const ROOM_CODE_CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // No O,0,1,I

export const MESSAGE_TYPES = {
  // Room management
  ROOM_CREATE: 'room:create',
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',
  ROOM_PARTICIPANTS: 'room:participants',

  // WebRTC signaling
  OFFER: 'webrtc:offer',
  ANSWER: 'webrtc:answer',
  ICE_CANDIDATE: 'webrtc:ice-candidate',
  CLOSE: 'webrtc:close',

  // System
  ERROR: 'error',
  PONG: 'pong',
} as const;

export const CONNECTION_STATES = {
  DISCONNECTED: 'disconnected',
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  RECONNECTING: 'reconnecting',
  FAILED: 'failed',
} as const;

export const PEER_STATES = {
  NEW: 'new',
  CHECKING: 'checking',
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  FAILED: 'failed',
  CLOSED: 'closed',
} as const;

export const STORAGE_KEYS = {
  SIGNALING_SERVER_URL: '@securem5/signaling_server_url',
  ICE_SERVERS: '@securem5/ice_servers',
  LOCAL_DEVICE_NAME: '@securem5/device_name',
  THEME: '@securem5/theme',
  AUTO_RECONNECT: '@securem5/auto_reconnect',
  CONNECTION_HISTORY: '@securem5/connection_history',
} as const;

export const NETWORK_STATS_INTERVAL = 1000;

export default {
  APP_NAME,
  APP_VERSION,
  SIGNALING_TIMEOUT,
  RECONNECT_INTERVAL,
  MAX_RECONNECT_ATTEMPTS,
  DEFAULT_ICE_SERVERS,
  ROOM_CODE_LENGTH,
  ROOM_CODE_CHARSET,
  MESSAGE_TYPES,
  CONNECTION_STATES,
  PEER_STATES,
  STORAGE_KEYS,
  NETWORK_STATS_INTERVAL,
};
