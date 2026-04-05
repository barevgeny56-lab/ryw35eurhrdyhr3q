/**
 * SecureM5 - ConnectionStatus Component
 *
 * Displays current connection state with visual indicators and reconnect info
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { colors } from '../theme';

interface ConnectionStatusProps {
  /** Override connection state */
  forceState?: 'connected' | 'connecting' | 'disconnected' | 'error';
  /** Don't show reconnect message */
  hideReconnect?: boolean;
}

export function ConnectionStatus({ forceState, hideReconnect = false }: ConnectionStatusProps) {
  const isConnected = useAppStore((state) => state.isConnected);
  const connectionStats = useAppStore((state) => state.connectionStats);
  const isLoading = useAppStore((state) => state.isLoading);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  const state = forceState || (isConnected ? 'connected' : isLoading ? 'connecting' : 'disconnected');

  // Pulse animation for connecting state
  useEffect(() => {
    if (state === 'connecting') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.7,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [state, pulseAnim]);

  const getIcon = (): string => {
    switch (state) {
      case 'connected':
        return 'wifi';
      case 'connecting':
        return 'wifi-refresh';
      case 'disconnected':
        return 'wifi-off';
      case 'error':
        return 'wifi-alert';
    }
  };

  const getColor = (): string => {
    const { success, warning, error, textSecondary } = colors.dark;
    switch (state) {
      case 'connected':
        return success;
      case 'connecting':
        return warning;
      case 'disconnected':
      case 'error':
        return error;
    }
  };

  const getStatusText = (): string => {
    switch (state) {
      case 'connected':
        return 'Подключено';
      case 'connecting':
        return 'Подключение...';
      case 'disconnected':
        return 'Отключено';
      case 'error':
        return 'Ошибка подключения';
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: pulseAnim,
          transform: [
            {
              scale: state === 'connecting' ? pulseAnim : 1,
            },
          ],
        },
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: getColor() }]}>
        <Icon name={getIcon()} size={16} color="#FFF" />
      </View>
      <Text style={[styles.statusText, { color: getColor() }]}>
        {getStatusText()}
      </Text>
    </Animated.View>
  );
}

// ============ Styles ============

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.dark.border,
    gap: 8,
  },
  iconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
});



