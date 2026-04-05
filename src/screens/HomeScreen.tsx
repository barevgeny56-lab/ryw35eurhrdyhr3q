/**
 * SecureM5 - HomeScreen
 *
 * Main landing screen with room actions and device info
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Icon';

import { colors } from '../theme';
import { useAppStore, useAppStoreDerived } from '../store/useAppStore';
import { useWebRTC } from '../hooks/useRoom';
import { ConnectionStatus } from '../components/ConnectionStatus';
import type { RootStackParamList } from '../types';

interface HomeScreenProps {
  onNavigate: (screen: keyof RootStackParamList, params?: any) => void;
  onSettings: () => void;
}

export function HomeScreen({ onNavigate }: HomeScreenProps) {
  const { settings, localDevice } = useAppStore();
  const { isConnected } = useAppStoreDerived();
  const { createRoomSession, joinRoom, connectToServer } = useWebRTC();

  const handleCreateRoom = async () => {
    try {
      // Ensure connected first
      if (!isConnected) {
        await connectToServer(settings.signalingServerUrl);
      }

      const room = createRoomSession(true);
      onNavigate('RoomDetails', { roomCode: room.code, isCreator: true });
    } catch (error) {
      console.error('Failed to create room:', error);
    }
  };

  const handleJoinRoom = () => {
    onNavigate('JoinRoom');
  };

  const handleStats = () => {
    onNavigate('MainTabs', { screen: 'Stats' });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>🔐 SecureM5</Text>
          <Text style={styles.tagline}>P2P Video Surveillance</Text>
        </View>

        {/* Connection Status */}
        <View style={styles.statusSection}>
          <ConnectionStatus />
        </View>

        {/* Device Info Card */}
        {localDevice && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon name="cellphone" size={20} color={colors.dark.primary} />
              <Text style={styles.cardTitle}>Устройство</Text>
            </View>
            <View style={styles.deviceInfo}>
              <Text style={styles.infoRow}>
                <Text style={styles.label}>Имя:</Text>{' '}
                <Text style={styles.value}>{localDevice.name}</Text>
              </Text>
              <Text style={styles.infoRow}>
                <Text style={styles.label}>ID:</Text>{' '}
                <Text style={[styles.value, styles.monospace]}>{localDevice.id.substring(0, 12)}...</Text>
              </Text>
              <Text style={styles.infoRow}>
                <Text style={styles.label}>Платформа:</Text>{' '}
                <Text style={styles.value}>{localDevice.platform}</Text>
              </Text>
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Действия</Text>

        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={[styles.actionButton, styles.createButton]}
            onPress={handleCreateRoom}
          >
            <Icon name="video-plus" size={32} color="#FFF" />
            <Text style={styles.actionTitle}>Создать комнату</Text>
            <Text style={styles.actionSubtitle}>Начать публикацию видео</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.joinButton]}
            onPress={handleJoinRoom}
          >
            <Icon name="account-multiple-plus" size={32} color="#FFF" />
            <Text style={styles.actionTitle}>Присоединиться</Text>
            <Text style={styles.actionSubtitle}>Войти в существующую</Text>
          </TouchableOpacity>
        </View>

        {/* Server Info */}
        <Text style={styles.sectionTitle}>Signaling Сервер</Text>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.label}>URL:</Text>
            <Text style={[styles.value, styles.monospace]} numberOfLines={1}>
              {settings.signalingServerUrl}
            </Text>
          </View>
        </View>

        {/* Settings Link */}
        <TouchableOpacity style={styles.settingsLink} onPress={onSettings}>
          <Icon name="cog" size={20} color={colors.dark.primary} />
          <Text style={styles.settingsLinkText}>Настроить сервер</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ============ Styles ============

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.dark.text,
  },
  tagline: {
    fontSize: 14,
    color: colors.dark.textSecondary,
    marginTop: 4,
  },
  statusSection: {
    marginBottom: 20,
  },
  card: {
    backgroundColor: colors.dark.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.dark.border,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark.text,
  },
  deviceInfo: {
    gap: 4,
  },
  infoRow: {
    fontSize: 14,
    color: colors.dark.textSecondary,
  },
  label: {
    fontWeight: '600',
    color: colors.dark.text,
  },
  value: {
    color: colors.dark.text,
  },
  monospace: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.dark.text,
    marginBottom: 12,
    marginTop: 8,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    backgroundColor: colors.dark.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: colors.dark.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  createButton: {
    backgroundColor: colors.dark.success,
  },
  joinButton: {
    backgroundColor: colors.dark.primary,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  actionSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  settingsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.dark.surface,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  settingsLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark.primary,
  },
});
