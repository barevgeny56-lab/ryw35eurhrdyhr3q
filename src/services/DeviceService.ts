/**
 * SecureM5 - Device Service
 *
 * Handles device identification, name management, and platform detection
 */

import {Platform} from 'react-native';
import {DeviceInfo} from '../types';
import {generateDeviceName, generatePeerId} from '../utils/helpers';

export class DeviceService {
  private deviceInfo: DeviceInfo | null = null;

  private static instance: DeviceService;

  private constructor() {}

  static getInstance(): DeviceService {
    if (!DeviceService.instance) {
      DeviceService.instance = new DeviceService();
    }
    return DeviceService.instance;
  }

  /**
   * Initialize or return the device info
   */
  async initialize(displayName?: string): Promise<DeviceInfo> {
    if (this.deviceInfo) {
      return this.deviceInfo;
    }

    const name = displayName || generateDeviceName(Platform.OS as 'ios' | 'android' | 'unknown');

    this.deviceInfo = {
      id: generatePeerId(),
      name: name,
      platform: Platform.OS as 'ios' | 'android',
      createdAt: Date.now(),
    };

    return this.deviceInfo;
  }

  /**
   * Get the current device info
   */
  getDevice(): DeviceInfo {
    if (!this.deviceInfo) {
      throw new Error('Device service not initialized. Call initialize() first.');
    }
    return this.deviceInfo;
  }

  /**
   * Update the device display name
   */
  updateName(newName: string): void {
    if (!this.deviceInfo) {
      throw new Error('Device service not initialized.');
    }
    if (newName.trim().length === 0) {
      throw new Error('Device name cannot be empty');
    }
    if (newName.length > 32) {
      throw new Error('Device name must be 32 characters or less');
    }
    this.deviceInfo.name = newName.trim();
  }

  /**
   * Get device ID
   */
  getDeviceId(): string {
    return this.getDevice().id;
  }

  /**
   * Get device display name
   */
  getDeviceName(): string {
    return this.getDevice().name;
  }

  /**
   * Get platform
   */
  getPlatform(): 'ios' | 'android' {
    return this.getDevice().platform;
  }

  /**
   * Check if this device matches the provided device ID
   */
  isMyDevice(deviceId: string): boolean {
    return this.getDeviceId() === deviceId;
  }
}

export default DeviceService.getInstance();
