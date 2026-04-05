/**
 * SecureM5 - VideoStream Component
 *
 * Displays a WebRTC video stream with status overlay and control buttons
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Platform } from 'react-native';
import { RTCView } from 'react-native-webrtc';
import type { MediaStream } from 'react-native-webrtc';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { colors } from '../theme';
import { useAppStore } from '../store/useAppStore';

interface VideoStreamProps {
  /** Remote video stream */
  stream?: MediaStream | null;
  /** Local video stream (for self-view) */
  localStream?: MediaStream | null;
  /** Whether muted or not */
  muted?: boolean;
  /** Device/peer name to display */
  peerName: string;
  /** Peer ID for stats display */
  peerId?: string;
  /** Width of the video container */
  width?: number;
  /** Height of the video container */
  height?: number;
  /** Whether to show the local stream */
  isLocal?: boolean;
}

export function VideoStream({
  stream,
  localStream,
  muted = false,
  peerName,
  peerId,
  width,
  height,
  isLocal = false,
}: VideoStreamProps) {
  const [showControls, setShowControls] = useState(false);
  const [isMuted, setIsMuted] = useState(muted);

  const isConnected = stream !== null && stream !== undefined;

  const containerWidth = width || Dimensions.get('window').width;
  const containerHeight = height || Dimensions.get('window').height;

  return (
    <View
      style={[
        styles.container,
        { width: containerWidth, height: containerHeight },
      ]}
      onStartShouldSetResponder={() => true}
      onPress={() => setShowControls(!showControls)}
    >
      {/* Video Render */}
      <View style={styles.videoContainer}>
        {isConnected ? (
          <RTCView
            streamURL={stream?.toURL() || ''}
            objectFit="cover"
            style={styles.video}
            zOrder={1}
          />
        ) : (
          <View style={styles.placeholderContainer}>
            <Icon
              name="video-off"
              size={48}
              color={colors.dark.textSecondary}
            />
            <Text style={styles.placeholderText}>No video available</Text>
          </View>
        )}
      </View>

      {/* Local Stream Preview (Self-view) */}
      {localStream && (
        <View style={styles.selfViewContainer}>
          <RTCView
            streamURL={localStream.toURL()}
            objectFit="cover"
            style={styles.selfViewVideo}
            mirror
            zOrder={1}
          />
        </View>
      )}

      {/* Overlay Info */}
      <View style={styles.overlay}>
        <View style={styles.infoContainer}>
          <View style={styles.nameBadge}>
            <Icon
              name={isConnected ? 'video' : 'video-off'}
              size={16}
              color="#FFF"
            />
            <Text style={styles.nameText}>
              {isLocal ? 'You' : peerName}
            </Text>
          </View>

          {/* Muted indicator */}
          {isMuted && (
            <View style={styles.mutedBadge}>
              <Icon
                name="microphone-off"
                size={14}
                color="#FFF"
              />
            </View>
          )}
        </View>

        {/* Stats */}
        {isConnected && peerId && showControls && (
          <PeerStats peerId={peerId} />
        )}
      </View>

      {/* Controls overlay (appears on tap) */}
      {showControls && (
        <View style={styles.controlsContainer}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => {
              setIsMuted(!isMuted);
            }}
          >
            <Icon
              name={isMuted ? 'microphone-off' : 'microphone'}
              size={24}
              color="#FFF"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => setShowControls(false)}
          >
            <Icon
              name="close"
              size={24}
              color="#FFF"
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// ============ Peer Stats ============

function PeerStats({ peerId }: { peerId: string }) {
  const connectionStats = useAppStore(
    (state) => state.connectionStats.get(peerId),
  );

  if (!connectionStats) return null;

  return (
    <View style={styles.statsContainer}>
      <View style={styles.statRow}>
        <Text style={styles.statLabel}>RTT: </Text>
        <Text style={styles.statValue}>
          {Math.round(connectionStats.roundTripTime * 1000)}ms
        </Text>
      </View>
      <View style={styles.statRow}>
        <Text style={styles.statLabel}>↓ </Text>
        <Text style={styles.statValue}>
          {(connectionStats.bytesReceived / 1024 / 1024).toFixed(2)} MB
        </Text>
      </View>
      <View style={styles.statRow}>
        <Text style={styles.statLabel}>↑ </Text>
        <Text style={styles.statValue}>
          {(connectionStats.bytesSent / 1024 / 1024).toFixed(2)} MB
        </Text>
      </View>
    </View>
  );
}

// ============ Styles ============

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    overflow: 'hidden',
  },
  videoContainer: {
    flex: 1,
    position: 'relative',
  },
  video: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2a2a2a',
  },
  placeholderText: {
    color: '#888',
    marginTop: 8,
    fontSize: 14,
  },
  selfViewContainer: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 120,
    height: 160,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#333',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.5,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  selfViewVideo: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  infoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nameBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 4,
    padding: 4,
    gap: 4,
  },
  nameText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  mutedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF3B30',
    borderRadius: 4,
    padding: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 4,
    padding: 4,
    marginTop: 4,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statLabel: {
    color: '#888',
    fontSize: 12,
    fontWeight: '600',
  },
  statValue: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '400',
  },
  controlsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 8,
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  controlButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 8,
    borderRadius: 20,
  },
});


