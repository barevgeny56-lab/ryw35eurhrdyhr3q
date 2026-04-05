/**
 * SecureM5 - PeerTile Component
 *
 * Compact grid tile showing peer status with video preview and name
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import type { MediaStream } from 'react-native-webrtc';
import { RTCView } from 'react-native-webrtc';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { colors } from '../theme';
import { Participant } from '../types';

interface PeerTileProps {
  participant: Participant;
  /** Remote video stream for this peer */
  stream?: MediaStream | null;
  /** Connection state indicator */
  connectionState?: 'connected' | 'connecting' | 'disconnected' | 'failed';
  /** Whether this is the local user */
  isLocal?: boolean;
  /** Tap handler for full-screen view */
  onPress?: () => void;
  /** Size variant */
  size?: 'small' | 'medium' | 'large';
}

export function PeerTile({
  participant,
  stream,
  connectionState = 'disconnected',
  isLocal = false,
  onPress,
  size = 'medium',
}: PeerTileProps) {
  const hasVideo = stream !== null && stream !== undefined;
  const isVideo = participant.streams.some((s) => s.type === 'video');

  const sizeStyles = getTileSizeStyles(size);

  const connectionColor =
    connectionState === 'connected'
      ? colors.dark.success
      : connectionState === 'connecting'
      ? colors.dark.warning
      : colors.dark.error;

  return (
    <TouchableOpacity
      style={[styles.container, sizeStyles.container]}
      activeOpacity={0.9}
      onPress={onPress}
    >
      {/* Video or Placeholder */}
      <View style={[styles.videoContainer, sizeStyles.video]}>
        {hasVideo ? (
          <RTCView
            streamURL={stream.toURL()}
            objectFit="cover"
            style={styles.video}
            zOrder={1}
          />
        ) : (
          <View style={styles.placeholder}>
            <Icon
              name="account-circle"
              size={48}
              color={colors.dark.textSecondary}
            />
            {!isVideo && (
              <Text style={styles.noVideoText}>No video</Text>
            )}
          </View>
        )}

        {/* Connection indicator */}
        <View style={[styles.connectionIndicator, { backgroundColor: connectionColor }]} />
      </View>

      {/* Peer Info Overlay */}
      <View style={styles.infoOverlay}>
        <Text style={styles.nameText} numberOfLines={1}>
          {isLocal ? '👤 Вы' : participant.deviceName}
        </Text>

        {/* Participant badges */}
        <View style={styles.badgesContainer}>
          {isVideo && (
            <View style={styles.badge}>
              <Icon name="video" size={12} color="#FFF" />
            </View>
          )}
          {participant.streams.some((s) => s.type === 'audio') && (
            <View style={styles.badge}>
              <Icon name="microphone" size={12} color="#FFF" />
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ============ Size Helpers ============

function getTileSizeStyles(size: 'small' | 'medium' | 'large') {
  const videoHeight = size === 'small' ? 120 : size === 'medium' ? 180 : 260;
  const containerHeight = size === 'small' ? 152 : size === 'medium' ? 212 : 292;

  return {
    container: {
      width: '100%',
      maxWidth: size === 'large' ? '100%' : '48%',
      height: containerHeight,
    },
    video: {
      height: videoHeight,
    },
  };
}

// ============ Styles ============

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dark.card,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.dark.border,
    margin: 4,
    ...Platform.select({
      ios: {
        shadowColor: colors.dark.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  videoContainer: {
    position: 'relative',
    backgroundColor: '#222',
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    ...StyleSheet.absoluteFillObject,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  noVideoText: {
    color: colors.dark.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  connectionIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.dark.card,
  },
  infoOverlay: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nameText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  badgesContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 4,
    borderRadius: 4,
  },
});


