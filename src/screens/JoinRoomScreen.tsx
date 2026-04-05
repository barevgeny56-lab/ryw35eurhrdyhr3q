/**
 * SecureM5 - JoinRoomScreen
 *
 * Input room code to join existing room
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Icon';

import { colors } from '../theme';
import { useAppStore } from '../store/useAppStore';
import { useWebRTC } from '../hooks/useRoom';

interface JoinRoomScreenProps {
  onNavigate: (screen: keyof RootStackParamList, params?: any) => void;
}

export function JoinRoomScreen({ onNavigate }: JoinRoomScreenProps) {
  const [roomCode, setRoomCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  const { settings } = useAppStore();
  const { joinRoom, connectToServer } = useWebRTC();
  const signaling = getSignalingService();
  const { isConnected } = useAppStoreDerived();

  const validateCode = (code: string): boolean => {
    return /^[A-Z0-9]{6}$/i.test(code);
  };

  const handleJoin = async () => {
    const trimmed = roomCode.trim().toUpperCase();

    if (!validateCode(trimmed)) {
      Alert.alert('Неверный код', 'Код комнаты должен состоять из 6 букв или цифр');
      return;
    }

    setIsJoining(true);

    try {
      // Ensure we're connected
      if (!isConnected) {
        await connectToServer(settings.signalingServerUrl);
      }

      // Join room
      await joinRoom(trimmed);

      // Navigate to room
      onNavigate('RoomDetails', { roomCode: trimmed, isCreator: false });
    } catch (error) {
      Alert.alert('Ошибка', error instanceof Error ? error.message : 'Не удалось присоединиться');
      setIsJoining(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Icon
          name="account-multiple-plus"
          size={80}
          color={colors.dark.success}
        />
        <Text style={styles.title}>Присоединиться к комнате</Text>

        <Text style={styles.description}>
          Введите 6-значный код комнаты, который вам предоставил создатель.
        </Text>

        <Text style={styles.label}>Код комнаты</Text>
        <TextInput
          style={styles.input}
          value={roomCode}
          onChangeText={setRoomCode}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="XXXXXX"
          placeholderTextColor={colors.dark.textSecondary}
          textAlign="center"
          fontSize={24}
          maxLength={6}
          enabled={!isJoining}
        />

        <TouchableOpacity
          style={[styles.joinButton, (!validateCode(roomCode) || isJoining) && styles.joinButtonDisabled]}
          onPress={handleJoin}
          disabled={!validateCode(roomCode) || isJoining}
        >
          <Text style={styles.joinButtonText}>
            {isJoining ? 'Подключение...' : 'Присоединиться'}
          </Text>
        </TouchableOpacity>

        {/* Connection hint */}
        {!isConnected && (
          <Text style={styles.hint}>
            Требуется подключение к signaling серверу
          </Text>
        )}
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
    maxWidth: 400,
    margin: 'auto',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.dark.text,
    marginTop: 16,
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark.text,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  input: {
    backgroundColor: colors.dark.card,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.dark.border,
    padding: 16,
    color: colors.dark.text,
    width: '100%',
    marginBottom: 24,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    letterSpacing: 8,
  },
  joinButton: {
    backgroundColor: colors.dark.primary,
    borderRadius: 12,
    padding: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  joinButtonDisabled: {
    backgroundColor: colors.dark.textSecondary,
  },
  joinButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  hint: {
    fontSize: 12,
    color: colors.dark.warning,
    textAlign: 'center',
  },
});
