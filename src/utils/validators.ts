/**
 * SecureM5 - Validation Utilities
 */

import {isValidWebSocketUrl, isValidHttpUrl} from './helpers';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validate signaling server URL
 */
export function validateServerUrl(url: string): ValidationResult {
  const errors: string[] = [];

  if (!url || url.trim().length === 0) {
    errors.push('Server URL is required');
    return {isValid: false, errors};
  }

  if (!isValidWebSocketUrl(url)) {
    errors.push('Invalid WebSocket URL format. Must start with ws:// or wss://');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate device name
 */
export function validateDeviceName(name: string): ValidationResult {
  const errors: string[] = [];

  if (!name || name.trim().length === 0) {
    errors.push('Device name is required');
    return {isValid: false, errors};
  }

  if (name.length > 32) {
    errors.push('Device name must be 32 characters or less');
  }

  const trimmed = name.trim();
  if (trimmed !== name) {
    errors.push('Device name cannot have leading or trailing spaces');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate room code
 */
export function validateRoomCode(code: string): ValidationResult {
  const errors: string[] = [];

  if (!code || code.trim().length === 0) {
    errors.push('Room code is required');
    return {isValid: false, errors};
  }

  const upperCode = code.toUpperCase();
  if (upperCode !== code) {
    errors.push('Room code must be uppercase');
  }

  if (code.length < 4 || code.length > 8) {
    errors.push('Room code must be 4-8 characters');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export default {
  validateServerUrl,
  validateDeviceName,
  validateRoomCode,
};
