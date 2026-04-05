/**
 * SecureM5 - CreateRoomScreen
 *
 * Simple confirmation screen to create a new room
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { colors } from '../theme';
import { useAppStore } from '../store/useAppStore';
import { useWebRTC } from '../hooks/useRoom';

interface CreateRoomScreenProps {
  onNavigate: (screen: keyof RootStackParamList, params?: any) => void;
  onBack?: () => void;
}

export function CreateRoomScreen({ onNavigate }: CreateRoomScreenProps) {
  const { localDevice } = useAppStore();
  const { createRoomSession, connectToServer } = useWebRTC();
  const { settings } = useAppStore();

  const handleCreate = async () => {
    try {
      // Ensure connected to signaling
      const signaling = getSignalingService();
      if (!signaling.isConnected()) {
        await connectToServer(settings.signalingServerUrl);
      }

      const room = createRoomSession(true);
      const roomCode = room.code;

      // Navigate to room
      onNavigate('RoomDetails', { roomCode, isCreator: true });
    } catch (error) {
      console.error('Failed to create room:', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Icon
          name="video"
          size={80}
          color={colors.dark.primary}
        />
        <Text style={styles.title}>Создать новую комнату</Text>

        <Text style={styles.description}>
          Вы создадите новую видео-комнату и станете её создателем. Другие участники смогут присоединиться по коду.
        </Text>

        <View style={styles.codePreviewContainer}>
          <Text style={styles.codeLabel}>Предпросмотр кода:</Text>
          <Text style={styles.codePreview}>XXXXXX</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.createButton} onPress={handleCreate}>
            <Text style={styles.createButtonText}>Создать комнату</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => onNavigate('MainTabs')}
          >
            <Text style={styles.cancelButtonText}>Отмена</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
    padding: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    maxWidth: 400,
    alignSelf: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.dark.text,
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  codePreviewContainer: {
    backgroundColor: colors.dark.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  codeLabel: {
    fontSize: 12,
    color: colors.dark.textSecondary,
    marginBottom: 8,
  },
  codePreview: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.dark.primary,
    letterSpacing: 8,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  actions: {
    width: '100%',
    gap: 12,
  },
  createButton: {
    backgroundColor: colors.dark.success,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  createButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  cancelButtonText: {
    color: colors.dark.text,
    fontSize: 16,
    fontWeight: '600',
  },
});
