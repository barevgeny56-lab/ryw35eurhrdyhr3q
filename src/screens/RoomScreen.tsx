/**
 * SecureM5 - RoomScreen
 *
 * Main room interface: video grid, participants, and room controls
 */

import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions, Alert, BackHandler, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/Icon';

import { colors } from '../theme';
import { VideoStream } from '../components/VideoCard';
import { useAppStore, useAppStoreDerived } from '../store/useAppStore';
import { getWebRTCService, LocalStream } from '../services/WebRTCService';
import { getSignalingService } from '../services/SignalingService';
import type { SignalingMessage } from '../types';

interface RoomScreenProps {
  route?: { params: { roomCode: string; isCreator: boolean } };
  onBack?: () => void;
}

export function RoomScreen({ route, onBack }: RoomScreenProps) {
  const { roomCode, isCreator } = route?.params || { roomCode: 'UNKNOWN', isCreator: false };

  const currentRoom = useAppStore((state) => state.currentRoom);
  const localDevice = useAppStore((state) => state.localDevice);
  const participants = useAppStore((state) => state.participants);
  const { setConnectionStats } = useAppStore.getState();

  const [localStream, setLocalStream] = useState<LocalStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, any>>(new Map());

  // Hardware back button handler
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert(
        'Покинуть комнату',
        'Вы уверены, что хотите покинуть комнату?',
        [
          { text: 'Остаться', style: 'cancel' },
          {
            text: 'Покинуть',
            style: 'destructive',
            onPress: handleLeaveRoom,
          },
        ],
      );
      return true;
    });

    return () => subscription.remove();
  }, []);

  // Initialize room
  useEffect(() => {
    const initRoom = async () => {
      try {
        const webrtc = getWebRTCService();
        const stream = await webrtc.getLocalStream(true, true);
        setLocalStream(stream);
      } catch (error) {
        Alert.alert('Ошибка', 'Не удалось получить доступ к камере или микрофону');
        console.error('Failed to get local stream:', error);
      }
    };

    initRoom();

    // Connect to signaling
    const signaling = getSignalingService();
    if (!signaling.isConnected()) {
      // Could auto-connect from settings
      console.log('Not connected to signaling server, waiting for user action...');
    }

    // Setup signaling callbacks
    signaling.on('message', (message: SignalingMessage) => {
      handleIncomingMessage(message);
    });

    // Setup WebRTC callbacks
    const webrtc = getWebRTCService();
    webrtc.setConnectionStateChangeCallback((peerId, state) => {
      console.log(`Peer ${peerId} state changed to: ${state}`);
      if (state === 'connected') {
        // Could trigger stats collection here
      }
      if (state === 'disconnected' || state === 'failed') {
        useAppStore.getState().removeParticipant(peerId);
      }
    });

    webrtc.setTrackCallback((peerId, stream) => {
      setRemoteStreams((prev) => {
        const next = new Map(prev);
        next.set(peerId, stream);
        return next;
      });
    });

    webrtc.setRemoveConnectionCallback((peerId) => {
      setRemoteStreams((prev) => {
        const next = new Map(prev);
        next.delete(peerId);
        return next;
      });
    });

    return () => {
      cleanup();
    };
  }, []);

  // Cleanup on unmount
  const cleanup = () => {
    const webrtc = getWebRTCService();
    const signaling = getSignalingService();

    webrtc.closeAllPeers();
    signaling.disconnect();

    useAppStore.getState().clearCurrentRoom();
  };

  // Handle incoming signaling messages
  const handleIncomingMessage = (message: SignalingMessage) => {
    const webrtc = getWebRTCService();

    switch (message.type) {
      case 'room:join': {
        // Someone wants to join, they are in the same room
        const { deviceId, deviceName } = message.payload;
        if (deviceId && deviceName) {
          const participant = {
            id: deviceId,
            deviceName,
            role: 'participant' as const,
            joinedAt: Date.now(),
            streams: [],
          };
          useAppStore.getState().addParticipant(participant);

          // Create peer connection as initiator
          const room = currentRoom || { code: roomCode };
          if (isCreator) {
            // Start the handshake
            webrtc.createPeer(deviceId, deviceName).then(() => {
              webrtc.createOffer(deviceId).then((offer) => {
                if (offer) {
                  signaling.send({
                    type: 'webrtc:offer',
                    payload: {
                      roomId: room.code,
                      deviceId: localDevice?.id,
                      sdp: offer,
                    },
                    sender: localDevice?.id,
                    timestamp: Date.now(),
                  } as any);
                }
              });
            });
          }
        }
        break;
      }

      case 'webrtc:offer': {
        const { deviceId, deviceName, sdp } = message.payload;
        if (deviceId && sdp) {
          webrtc.processOffer(deviceId, deviceName || 'Unknown', sdp).then((answer) => {
            if (answer) {
              signaling.send({
                type: 'webrtc:answer',
                payload: {
                  roomId: currentRoom?.code,
                  sdp: answer,
                },
                sender: localDevice?.id,
                timestamp: Date.now(),
              } as any);
            }
          });
        }
        break;
      }

      case 'webrtc:answer': {
        const { sdp } = message.payload;
        // Set remote answer for our offer
        break;
      }

      case 'webrtc:ice-candidate': {
        const { candidate } = message.payload;
        // Handle ICE candidate
        break;
      }

      default:
        break;
    }
  };

  // Leave room
  const handleLeaveRoom = () => {
    cleanup();
    if (onBack) {
      onBack();
    }
  };

  // Toggle mute
  const handleToggleMute = () => {
    // Implementation would go here
  };

  const videoSize = (Dimensions.get('window').width - 16) / 2;
  const participantCount = participants.length + 1; // +1 for local

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.roomCode}>Комната</Text>
          <Text style={styles.roomCodeValue}>{roomCode}</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.participantCount}>
            {participantCount} участник{participantCount > 1 ? 'ов' : ''}
          </Text>
          <Text style={styles.liveIndicator}>● LIVE</Text>
        </View>
      </View>

      {/* Video Grid */}
      <View style={styles.videoGrid}>
        {Array.from(remoteStreams.entries()).map(([peerId, stream]) => {
          const peer = participants.find((p) => p.id === peerId);
          return (
            <View key={peerId} style={[styles.videoTile, { width: videoSize, height: videoSize * 1.3 }]}>
              <VideoStream
                stream={stream}
                peerName={peer?.deviceName || peerId}
                peerId={peerId}
                width={videoSize}
                height={videoSize * 1.3}
              />
            </View>
          );
        })}

        {/* Local Stream Preview */}
        {localStream && (
          <View style={[styles.videoTile, { width: videoSize, height: videoSize * 1.3 }]}>
            <VideoStream
              stream={localStream.combined}
              peerName={localDevice?.name || 'Вы'}
              isLocal
              width={videoSize}
              height={videoSize * 1.3}
            />
          </View>
        )}

        {/* Empty State */}
        {remoteStreams.size === 0 && (
          <View style={styles.emptyVideoGrid}>
            <Text style={styles.emptyText}>Ожидание участников...</Text>
            <Text style={styles.emptySubtext}>
              Код комнаты: {roomCode}
            </Text>
          </View>
        )}
      </View>

      {/* Footer Controls */}
      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <Text style={styles.roomInfo}>
            Комната: <Text style={styles.bold}>{roomCode}</Text>
          </Text>
        </View>

        <View style={styles.footerRight}>
          <TouchableOpacity style={[styles.footerButton, styles.muteButton]} onPress={handleToggleMute}>
            <Text style={styles.footerButtonText}>Mute</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.footerButton, styles.leaveButton]} onPress={handleLeaveRoom}>
            <Text style={styles.footerButtonText}>Покинуть</Text>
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.dark.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  roomCode: {
    fontSize: 14,
    color: colors.dark.textSecondary,
  },
  roomCodeValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.dark.text,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    letterSpacing: 2,
  },
  participantCount: {
    fontSize: 12,
    color: colors.dark.textSecondary,
  },
  liveIndicator: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.dark.error,
  },
  videoGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 4,
    alignContent: 'flex-start',
  },
  videoTile: {
    margin: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  emptyVideoGrid: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.7,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark.textSecondary,
  },
  emptySubtext: {
    fontSize: 12,
    color: colors.dark.textSecondary,
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.dark.surface,
    borderTopWidth: 1,
    borderTopColor: colors.dark.border,
  },
  footerLeft: {
    flex: 1,
  },
  footerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  footerButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  muteButton: {
    backgroundColor: colors.dark.warning,
  },
  leaveButton: {
    backgroundColor: colors.dark.error,
  },
  footerButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFF',
  },
  roomInfo: {
    fontSize: 12,
    color: colors.dark.textSecondary,
  },
  bold: {
    fontWeight: '700',
    color: colors.dark.text,
  },
});
