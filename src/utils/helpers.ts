/**
 * SecureM5 - Utility Helper Functions
 */

import {ROOM_CODE_CHARSET, ROOM_CODE_LENGTH} from './constants';

/**
 * Generate a random room code
 */
export function generateRoomCode(length: number = ROOM_CODE_LENGTH): string {
  const chars = ROOM_CODE_CHARSET;
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Validate a room code format
 */
export function isValidRoomCode(code: string): boolean {
  const pattern = /^[A-Z0-9]+$/;
  return pattern.test(code) && code.length >= 4 && code.length <= 8;
}

/**
 * Generate a unique peer ID
 */
export function generatePeerId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${random}`;
}

/**
 * Generate a device display name from platform info
 */
export function generateDeviceName(platform: 'ios' | 'android' | 'unknown' = 'unknown'): string {
  const adjectives = [
    'Brave', 'Clever', 'Eager', 'Fierce', 'Gentle', 'Happy',
    'Iris', 'Jagged', 'Keen', 'Lucky', 'Mighty', 'Noble',
    'Proud', 'Quick', 'Rapid', 'Swift', 'Vivid', 'Wise',
  ];
  const nouns = [
    'Eagle', 'Falcon', 'Hawk', 'Owl', 'Raven',
    'Wolf', 'Bear', 'Lion', 'Tiger', 'Panther',
    'Dragon', 'Phoenix', 'Falcon', 'Fox', 'Badger',
  ];

  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const suffix = Math.floor(Math.random() * 1000);

  return `${adj}-${noun}-${suffix}`;
}

/**
 * Format bytes to human readable string
 */
export function formatBytes(bytes: number, decimals: number = 1): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`;
}

/**
 * Format milliseconds to human readable duration
 */
export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}:${(minutes % 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
  }
  return `${minutes}:${(seconds % 60).toString().padStart(2, '0')}`;
}

/**
 * Format RTT to human readable string
 */
export function formatRTT(ms: number): string {
  if (ms < 0) return 'N/A';
  if (ms < 50) return `${ms.toFixed(0)}ms (Excellent)`;
  if (ms < 100) return `${ms.toFixed(0)}ms (Good)`;
  if (ms < 200) return `${ms.toFixed(0)}ms (Fair)`;
  return `${ms.toFixed(0)}ms (Poor)`;
}

/**
 * Debounce a function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeout !== null) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => {
      func(...args);
      timeout = null;
    }, wait);
  };
}

/**
 * Sleep utility
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Check if URL is a valid WebSocket URL
 */
export function isValidWebSocketUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'ws:' || parsed.protocol === 'wss:';
  } catch {
    return false;
  }
}

/**
 * Check if URL is valid HTTP/HTTPS
 */
export function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
