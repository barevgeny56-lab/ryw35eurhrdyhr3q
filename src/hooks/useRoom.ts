/**
 * SecureM5 - useWebRTC Hook
 *
 * Orchestrates WebRTC service + signaling + store for room lifecycle.
 * This is the main integration hook that ties services together with the UI.
 */

import { useCallback, useRef, useEffect } from 'react';
import type { MediaStream } from 'react-native-webrtc';

import { useAppStore, createRoom as createRoomFunc, createParticipant } from '../store/useAppStore';
import { getSignalingService } from '../services/SignalingService';
import { getWebRTCService, LocalStream } from '../services/WebRTCService';
import { SignalingMessage } from '../types';

interface UseWebRTCOptions {
  onPeerConnected?: (peerId: string) => void;
  onPeerDisconnected?: (peerId: string) => void;
  onTrackReceived?: (peerId: string, stream: MediaStream) => void;
  onError?: (error: string) => void;
  autoJoin?: boolean;
}

export function useWebRTC(options: UseWebRTCOptions = {}) {
  const { onPeerConnected, onPeerDisconnected, onTrackReceived, onError } = options;

  const localDevice = useAppStore((state) => state.localDevice);
  const currentRoom = useAppStore((state) => state.currentRoom);
  const participants = useAppStore((state) => state.participants);

  // Callbacks ref to avoid stale closures
  const callbacksRef = useRef(options);
  callbacksRef.current = options;

  // Room creation
  const createRoomSession = useCallback(
    (isCreator: boolean = true) => {
      if (!localDevice) {
        throw new Error('Local device not initialized');
      }

      const room = createRoomFunc(localDevice.id, isCreator);
      useAppStore.getState().setCurrentRoom(room);

      const local = createParticipant(localDevice, 'creator');

      useAppStore.getState().addParticipant(local);

      return room;
    },
    [localDevice],
  );

  // Join room
  const joinRoom = useCallback(
    (roomCode: string) => {
      if (!localDevice) {
        throw new Error('Local device not initialized');
      }

      useAppStore.getState().setLoading(true);

      // Send join message through signaling
      const signaling = getSignalingService();
      if (!signaling.isConnected()) {
        throw new Error('Not connected to signaling server');
      }

      const message: SignalingMessage = {
        type: 'room:join',
        payload: {
          roomCode,
          deviceId: localDevice.id,
          deviceName: localDevice.name,
        },
        timestamp: Date.now(),
      };

      signaling.send(message);

      // Create room locally (will be updated with participants from server)
      const room = {
        code: roomCode,
        createdAt: Date.now(),
        creatorId: '', // will be populated by server
        participants: [],
        meshTopology: true,
      };

      useAppStore.getState().setCurrentRoom(room);

      useAppStore.getState().setLoading(false);

      return room;
    },
    [localDevice],
  );

  // Leave room
  const leaveRoom = useCallback(() => {
    const signaling = getSignalingService();
    if (signaling.isConnected()) {
      signaling.send({
        type: 'room:leave',
        payload: {
          roomCode: currentRoom?.code,
        },
        timestamp: Date.now(),
      } as SignalingMessage);
    }

    const webrtc = getWebRTCService();
    webrtc.closeAllPeers();
    webrtc.stopLocalStream();

    useAppStore.getState().clearCurrentRoom();
  }, [currentRoom]);

  // Connect to signaling server
  const connectToServer = useCallback(
    async (serverUrl: string) => {
      const signaling = getSignalingService();
      await signaling.connect(serverUrl);
      useAppStore.getState().setIsConnected(true);
    },
    [],
  );

  // Disconnect from signaling
  const disconnect = useCallback(() => {
    const signaling = getSignalingService();
    signaling.disconnect();
    useAppStore.getState().setIsConnected(false);
  }, []);

  // Create WebRTC peer connection
  const createPeerConnection = useCallback(
    async (peerId: string, peerName: string) => {
      const webrtc = getWebRTCService();
      return await webrtc.createPeer(peerId, peerName);
    },
    [],
  );

  // Send offer
  const createOffer = useCallback(
    async (peerId: string) => {
      const webrtc = getWebRTCService();
      return await webrtc.createOffer(peerId);
    },
    [],
  );

  // Process offer and create answer
  const processOffer = useCallback(
    async (peerId: string, peerName: string, sdp: RTCSessionDescriptionInit) => {
      const webrtc = getWebRTCService();
      return await webrtc.processOffer(peerId, peerName, sdp);
    },
    [],
  );

  // Set remote answer
  const setAnswer = useCallback(
    async (peerId: string, sdp: RTCSessionDescriptionInit) => {
      const webrtc = getWebRTCService();
      return await webrtc.setAnswer(peerId, sdp);
    },
    [],
  );

  // Add ICE candidate
  const addIceCandidate = useCallback(
    async (peerId: string, candidate: RTCIceCandidateInit) => {
      const webrtc = getWebRTCService();
      return await webrtc.addIceCandidate(peerId, candidate);
    },
    [],
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      leaveRoom();
    };
  }, [leaveRoom]);

  return {
    createRoomSession,
    joinRoom,
    leaveRoom,
    connectToServer,
    disconnect,
    createPeerConnection: async (peerId: string, peerName: string) => {
      const webrtc = getWebRTCService();
      return await webrtc.createPeer(peerId, peerName);
    },
    createOffer: async (peerId: string) => {
      const webrtc = getWebRTCService();
      return await webrtc.createOffer(peerId);
    },
    processOffer: async (peerId: string, peerName: string, sdp: RTCSessionDescriptionInit) => {
      const webrtc = getWebRTCService();
      return await webrtc.processOffer(peerId, peerName, sdp);
    },
    setAnswer: async (peerId: string, sdp: RTCSessionDescriptionInit) => {
      const webrtc = getWebRTCService();
      return await webrtc.setAnswer(peerId, sdp);
    },
    addIceCandidate: async (peerId: string, candidate: RTCIceCandidateInit) => {
      const webrtc = getWebRTCService();
      return await webrtc.addIceCandidate(peerId, candidate);
    },
    participants,
    currentRoom,
  };
}
