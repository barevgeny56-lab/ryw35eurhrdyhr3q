/**
 * SecureM5 - NetworkScreen
 *
 * Mesh topology visualization of connected peers
 */

import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/Icon';

import { colors } from '../theme';
import { useAppStore, useAppStoreDerived } from '../store/useAppStore';
import { PeerTile } from '../components/PeerTile';

export function NetworkScreen() {
  const { participants, localDevice } = useAppStore();
  const { connectedPeerCount } = useAppStoreDerived();

  const localParticipant = localDevice
    ? {
        id: localDevice.id,
        deviceName: localDevice.name,
        role: 'creator' as const,
        joinedAt: Date.now(),
        streams: [],
      }
    : null;

  const allParticipants = [localParticipant, ...participants].filter(Boolean);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Сеть</Text>
        <Text style={styles.subtitle}>
          {participants.length} участников, {connectedPeerCount} подключено
        </Text>
      </View>

      {allParticipants.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon
            name="account-group-outline"
            size={64}
            color={colors.dark.textSecondary}
          />
          <Text style={styles.emptyTitle}>Нет участников</Text>
          <Text style={styles.emptyDescription}>
            Создайте комнату или присоединитесь к существующей, чтобы начать видеосвязь
          </Text>
        </View>
      ) : (
        <FlatList
          data={allParticipants}
          keyExtractor={(item) => item!.id}
          renderItem={({ item }) => (
            <PeerTile
              participant={item!}
              isLocal={item!.id === localDevice?.id}
              size="medium"
            />
          )}
          numColumns={2}
          contentContainerStyle={styles.peersGrid}
          ListHeaderComponent={
            <Text style={styles.sectionHeader}>Участники ({allParticipants.length})</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.dark.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.dark.textSecondary,
    marginTop: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.7,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.dark.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 32,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark.textSecondary,
    marginBottom: 12,
    marginLeft: 4,
  },
  peersGrid: {
    paddingBottom: 16,
  },
});
