/**
 * SecureM5 - Main App Entry
 *
 * Root component with navigation and initialization
 */

import React, { useEffect, useState } from 'react';
import { Platform, StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AppNavigator } from './src/navigation/AppNavigator';
import { useAppStore, createDeviceInfo } from './src/store/useAppStore';
import { getSignalingService } from './src/services/SignalingService';

// Initialize device on first launch
function useInitializeApp() {
  const localDevice = useAppStore((state) => state.localDevice);
  const setLocalDevice = useAppStore((state) => state.setLocalDevice);
  const settings = useAppStore((state) => state.settings);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      // If device already set, we're good
      if (localDevice) {
        setInitialized(true);
        return;
      }

      // Create device
      const device = createDeviceInfo(Platform.OS as 'ios' | 'android');
      setLocalDevice(device);

      // Auto-connect to signaling server if URL is configured
      const signaling = getSignalingService();
      if (settings.signalingServerUrl && !signaling.isConnected()) {
        try {
          await signaling.connect(settings.signalingServerUrl);
        } catch (error) {
          console.log('Auto-connect failed, user will need to connect manually');
        }
      }

      setInitialized(true);
    };

    init();
  }, []);

  return initialized;
}

export default function App() {
  const initialized = useInitializeApp();

  if (!initialized) {
    // Could render splash screen here
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <AppNavigator />
    </GestureHandlerRootView>
  );
}
