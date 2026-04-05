/**
 * SecureM5 - StatsScreen
 *
 * Real-time connection statistics and performance metrics
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import Icon from 'react-native-vector-icons/Icon';

import { colors } from '../theme';
import { useAppStore, useAppStoreDerived } from '../store/useAppStore';

export function StatsScreen() {
  const { connectionStats, participants } = useAppStore();
  const { connectedPeerCount } = useAppStoreDerived();

  const entries = Array.from(connectionStats.entries());
  const hasStats = entries.length > 0;

  const totalSent = entries.reduce((sum, [, stats]) => sum + stats.bytesSent, 0);
  const totalRecv = entries.reduce((sum, [, stats]) => sum + stats.bytesReceived, 0);
  const avgRtt =
    entries.length > 0
      ? entries.reduce((sum, [, stats]) => sum + stats.roundTripTime, 0) / entries.length
      : 0;
  const maxBitrate =
    entries.length > 0
      ? Math.max(...entries.map(([, stats]) => stats.availableOutgoingBitrate))
      : 0;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={false} onRefresh={() => {}} tintColor={colors.dark.primary} />
      }
    >
      <Text style={styles.title}>Статистика</Text>

      {/* Overview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Обзор</Text>
        <View style={styles.row}>
          <StatCard icon="account-multiple" label="Подключено" value={connectedPeerCount.toString()} />
          <StatCard icon="video" label="Видео" value={hasStats ? entries.length.toString() : '0'} />
        </View>

        <View style={styles.row}>
          <StatCard
            icon="arrow-up"
            label="Отправлено"
            value={`${(totalSent / 1024 / 1024).toFixed(2)} MB`}
          />
          <StatCard
            icon="arrow-down"
            label="Получено"
            value={`${(totalRecv / 1024 / 1024).toFixed(2)} MB`}
          />
        </View>
      </View>

      {/* Peers Detail */}
      {hasStats && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>По участникам</Text>

          {entries.map(([peerId, stats]) => {
            const peer = participants.find(p => p.id === peerId);
            return (
              <View key={peerId} style={styles.peerStats}>
                <View style={styles.peerHeader}>
                  <Text style={styles.peerName}>
                    {peer?.deviceName || peerId.substring(0, 8)}
                  </Text>
                  <View style={[styles.statusDot, { backgroundColor: colors.dark.success }]} />
                </View>
                <View style={styles.statsGrid}>
                  <Text style={styles.statItem}>
                    RTT: <Text style={styles.statValue}>{Math.round(stats.roundTripTime * 1000)}ms</Text>
                  </Text>
                  <Text style={styles.statItem}>
                    ↑ <Text style={styles.statValueBitrate}>{stats.availableOutgoingBitrate || 0} kbps</Text>
                  </Text>
                  <Text style={styles.statItem}>
                    ↓ <Text style={styles.statValueBitrate}>{stats.availableIncomingBitrate || 0} kbps</Text>
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* No Data */}
      {!hasStats && (
        <View style={styles.emptyState}>
          <Icon
            name="speedometer"
            size={48}
            color={colors.dark.textSecondary}
          />
          <Text style={styles.emptyText}>Нет данных по подключениям</Text>
          <Text style={styles.emptyDescription}>
            Статистика появляется при активных видеосоединениях
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

// ============ Stat Card ============

function StatCard({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      <Icon name={icon as any} size={24} color={colors.dark.primary} />
      <Text style={styles.statCardValue}>{value}</Text>
      <Text style={styles.statCardLabel}>{label}</Text>
    </View>
  );
}

// ============ Styles ============

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.dark.background,
    flexGrow: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.dark.text,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.dark.text,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.dark.card,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  statCardValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.dark.text,
    marginTop: 8,
  },
  statCardLabel: {
    fontSize: 12,
    color: colors.dark.textSecondary,
    marginTop: 4,
  },
  peerStats: {
    backgroundColor: colors.dark.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  peerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  peerName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark.text,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    fontSize: 12,
    color: colors.dark.textSecondary,
  },
  statValue: {
    fontWeight: '600',
    color: colors.dark.text,
  },
  statValueBitrate: {
    fontWeight: '600',
    color: colors.dark.success,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 48,
    opacity: 0.7,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark.text,
    marginTop: 12,
  },
  emptyDescription: {
    fontSize: 14,
    color: colors.dark.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
});
