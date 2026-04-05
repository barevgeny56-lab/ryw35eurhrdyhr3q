/**
 * SecureM5 - WebRTC Service
 *
 * Manages peer connections, media streams, and connection stats.
 * Supports mesh topology where every peer connects to every other peer.
 */

import {
  registerGlobals,
  MediaStream,
  mediaDevices,
  RTCSessionDescription,
  RTCIceCandidate,
  RTCPeerConnection,
} from 'react-native-webrtc';

import {WebRTCConfiguration, RTCPeerConnectionState, ConnectionStats} from '../types';
import {DEFAULT_ICE_SERVERS} from '../utils/constants';

registerGlobals();

export interface PeerConnection {
  connection: RTCPeerConnection;
  remoteDeviceId: string;
  remoteDeviceName: string;
  state: RTCPeerConnectionState;
  iceConnectionState: RTCIceConnectionState;
  videoStream: MediaStream | null;
  audioStream: MediaStream | null;
}

export interface LocalStream {
  video: MediaStream | null;
  audio: MediaStream | null;
  combined: MediaStream | null;
}

export interface WebRTCStats {
  peerId: string;
  connectionState: RTCPeerConnectionState;
  iceConnectionState: RTCIceConnectionState;
  stats: ConnectionStats | null;
  error: string | null;
}

export class WebRTCService {
  private localStream: LocalStream = {
    video: null,
    audio: null,
    combined: null,
  };

  private peerConnections: Map<string, PeerConnection> = new Map();
  private onIceCandidateCallback: ((peerId: string, candidate: RTCIceCandidateInit) => void) | null = null;
  private onConnectionStateChangeCallback: ((peerId: string, state: RTCPeerConnectionState) => void) | null = null;
  private onTrackCallback: ((peerId: string, stream: MediaStream) => void) | null = null;
  private onRemoveConnectionCallback: ((peerId: string) => void) | null = null;

  private config: WebRTCConfiguration = {
    iceServers: DEFAULT_ICE_SERVERS,
  };

  // ==================== Lifecycle ====================

  constructor() {
    this.config = {
      iceServers: DEFAULT_ICE_SERVERS,
    };
  }

  /**
   * Configure the WebRTC service
   */
  configure(config: Partial<WebRTCConfiguration>): void {
    if (config.iceServers) {
      this.config.iceServers = config.iceServers;
    }
  }

  // ==================== Camera & Microphone ====================

  /**
   * Get the local media stream (camera + microphone)
   */
  async getLocalStream(video: boolean = true, audio: boolean = true): Promise<LocalStream> {
    try {
      const constraints = {
        audio,
        video,
      };

      if (video) {
        const stream = await mediaDevices.getUserMedia(constraints);
        this.localStream.combined = stream;
        return this.localStream;
      }

      if (audio) {
        const stream = await mediaDevices.getUserMedia({audio: true, video: false});
        this.localStream.audio = stream;
        return this.localStream;
      }

      return this.localStream;
    } catch (error) {
      console.error('[WebRTCService] Failed to get local stream:', error);
      throw error;
    }
  }

  /**
   * Get the local stream for sharing
   */
  getCombinedStream(): MediaStream | null {
    return this.localStream.combined;
  }

  /**
   * Stop the local stream and release camera/microphone
   */
  stopLocalStream(): void {
    if (this.localStream.combined) {
      this.localStream.combined.getTracks().forEach(track => track.stop());
      this.localStream.combined = null;
      this.localStream.video = null;
      this.localStream.audio = null;
    }
  }

  // ==================== Peer Connections ====================

  /**
   * Create a new RTCPeerConnection
   */
  private createPeerConnection(): RTCPeerConnection {
    const pc = new RTCPeerConnection(this.config);

    // Add local stream tracks
    if (this.localStream.combined) {
      this.localStream.combined.getTracks().forEach(track => {
        pc.addTrack(track, this.localStream.combined!);
      });
    }

    return pc;
  }

  /**
   * Create and start a peer connection to a remote device
   */
  async createPeer(peerId: string, peerName: string): Promise<PeerConnection> {
    // Check if connection already exists
    const existing = this.peerConnections.get(peerId);
    if (existing) {
      console.warn(`[WebRTCService] Peer ${peerId} already exists, returning existing connection`);
      return existing;
    }

    const pc = this.createPeerConnection();
    const connection: PeerConnection = {
      connection: pc,
      remoteDeviceId: peerId,
      remoteDeviceName: peerName,
      state: 'new',
      iceConnectionState: 'new',
      videoStream: null,
      audioStream: null,
    };

    // State change handler
    pc.onconnectionstatechange = () => {
      const newState = pc.connectionState as RTCPeerConnectionState;
      connection.state = newState;
      this.onConnectionStateChangeCallback?.(peerId, newState);
    };

    // ICE connection state handler
    pc.oniceconnectionstatechange = () => {
      connection.iceConnectionState = pc.iceConnectionState;
    };

    // ICE candidate handler
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.onIceCandidateCallback?.(peerId, event.candidate);
      }
    };

    // Track received
    pc.ontrack = (event) => {
      const stream = event.streams[0];
      console.log(`[WebRTCService] Received track from ${peerName}: ${event.track.kind}`);

      if (event.track.kind === 'video') {
        connection.videoStream = stream;
      } else if (event.track.kind === 'audio') {
        connection.audioStream = stream;
      }

      this.onTrackCallback?.(peerId, stream);
    };

    this.peerConnections.set(peerId, connection);
    return connection;
  }

  /**
   * Create an SDP offer for a peer
   */
  async createOffer(peerId: string): Promise<RTCSessionDescriptionInit | null> {
    const peer = this.peerConnections.get(peerId);
    if (!peer) {
      console.error(`[WebRTCService] Cannot create offer: peer ${peerId} not found`);
      return null;
    }

    try {
      const offer = await peer.connection.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      });

      await peer.connection.setLocalDescription(offer);
      return offer;
    } catch (error) {
      console.error(`[WebRTCService] Failed to create offer for ${peerId}:`, error);
      return null;
    }
  }

  /**
   * Process a remote SDP offer and create an answer
   */
  async processOffer(
    peerId: string,
    peerName: string,
    remoteSdp: RTCSessionDescriptionInit,
  ): Promise<RTCSessionDescriptionInit | null> {
    let peer = this.peerConnections.get(peerId);

    // Create connection if it doesn't exist
    if (!peer) {
      peer = await this.createPeer(peerId, peerName);
    }

    try {
      await peer.connection.setRemoteDescription(new RTCSessionDescription(remoteSdp));

      const answer = await peer.connection.createAnswer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      });

      await peer.connection.setLocalDescription(answer);
      return answer;
    } catch (error) {
      console.error(`[WebRTCService] Failed to process offer from ${peerId}:`, error);
      return null;
    }
  }

  /**
   * Set a remote answer
   */
  async setAnswer(peerId: string, answer: RTCSessionDescriptionInit): Promise<boolean> {
    const peer = this.peerConnections.get(peerId);
    if (!peer) {
      console.error(`[WebRTCService] Cannot set answer: peer ${peerId} not found`);
      return false;
    }

    try {
      await peer.connection.setRemoteDescription(new RTCSessionDescription(answer));
      return true;
    } catch (error) {
      console.error(`[WebRTCService] Failed to set answer for ${peerId}:`, error);
      return false;
    }
  }

  /**
   * Add an ICE candidate
   */
  async addIceCandidate(peerId: string, candidate: RTCIceCandidateInit): Promise<boolean> {
    const peer = this.peerConnections.get(peerId);
    if (!peer) {
      console.warn(`[WebRTCService] Cannot add ICE candidate: peer ${peerId} not found`);
      return false;
    }

    try {
      await peer.connection.addIceCandidate(new RTCIceCandidate(candidate));
      return true;
    } catch (error) {
      console.error(`[WebRTCService] Failed to add ICE candidate for ${peerId}:`, error);
      return false;
    }
  }

  /**
   * Close and remove a peer connection
   */
  closePeer(peerId: string): void {
    const peer = this.peerConnections.get(peerId);
    if (!peer) {
      return;
    }

    // Stop remote streams
    if (peer.videoStream) {
      peer.videoStream.getTracks().forEach(track => track.stop());
    }
    if (peer.audioStream) {
      peer.audioStream.getTracks().forEach(track => track.stop());
    }

    // Close connection
    peer.connection.getSenders().forEach(sender => {
      if (sender.track) {
        peer.connection.removeTrack(sender);
      }
    });

    peer.connection.close();
    this.peerConnections.delete(peerId);

    console.log(`[WebRTCService] Closed connection from ${peer.remoteDeviceName} (${peerId})`);

    this.onRemoveConnectionCallback?.(peerId);
  }

  /**
   * Close all peer connections
   */
  closeAllPeers(): void {
    const peerIds = Array.from(this.peerConnections.keys());
    peerIds.forEach(peerId => this.closePeer(peerId));
    this.stopLocalStream();
  }

  // ==================== Callbacks ====================

  setIceCandidateCallback(
    callback: (peerId: string, candidate: RTCIceCandidateInit) => void,
  ): void {
    this.onIceCandidateCallback = callback;
  }

  setConnectionStateChangeCallback(
    callback: (peerId: string, state: RTCPeerConnectionState) => void,
  ): void {
    this.onConnectionStateChangeCallback = callback;
  }

  setTrackCallback(callback: (peerId: string, stream: MediaStream) => void): void {
    this.onTrackCallback = callback;
  }

  setRemoveConnectionCallback(callback: (peerId: string) => void): void {
    this.onRemoveConnectionCallback = callback;
  }

  // ==================== Stats & Utilities ====================

  /**
   * Get statistics for a specific peer connection
   */
  async getStats(peerId: string): Promise<WebRTCStats | null> {
    const peer = this.peerConnections.get(peerId);
    if (!peer) {
      return null;
    }

    try {
      const stats = await peer.connection.getStats();
      let connectionStats: ConnectionStats = {
        bytesSent: 0,
        bytesReceived: 0,
        packetsLost: 0,
        roundTripTime: 0,
        availableOutgoingBitrate: 0,
        availableIncomingBitrate: 0,
      };

      stats.forEach(report => {
        if (report.type === 'outbound-rtp' && report.kind === 'video') {
          connectionStats.bytesSent = Number(report.bytesSent) || 0;
          connectionStats.availableOutgoingBitrate = Number(report.availableOutgoingBitrate) || 0;
        }
        if (report.type === 'inbound-rtp' && report.kind === 'video') {
          connectionStats.bytesReceived = Number(report.bytesReceived) || 0;
          connectionStats.availableIncomingBitrate = Number(report.availableIncomingBitrate) || 0;
          connectionStats.packetsLost = Number(report.packetsLost) || 0;
        }
        if (report.type === 'candidate-pair' && report.state === 'succeeded') {
          connectionStats.roundTripTime = Number(report.currentRoundTripTime) || 0;
        }
      });

      return {
        peerId,
        connectionState: peer.connection.connectionState as RTCPeerConnectionState,
        iceConnectionState: peer.connection.iceConnectionState,
        stats: connectionStats,
        error: null,
      };
    } catch (error) {
      return {
        peerId,
        connectionState: peer.state,
        iceConnectionState: peer.iceConnectionState,
        stats: null,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get all active peer IDs
   */
  getPeerIds(): string[] {
    return Array.from(this.peerConnections.keys());
  }

  /**
   * Get a specific peer connection
   */
  getPeer(peerId: string): PeerConnection | undefined {
    return this.peerConnections.get(peerId);
  }

  /**
   * Get all peer connections
   */
  getAllPeers(): PeerConnection[] {
    return Array.from(this.peerConnections.values());
  }

  /**
   * Check if connected to a specific peer
   */
  isConnected(peerId: string): boolean {
    const peer = this.peerConnections.get(peerId);
    return peer?.iceConnectionState === 'connected' || peer?.iceConnectionState === 'completed';
  }

  /**
   * Get the number of active connections
   */
  getActiveConnectionCount(): number {
    return this.getPeerIds().filter(id => this.isConnected(id)).length;
  }
}

let instance: WebRTCService | null = null;

export function getWebRTCService(): WebRTCService {
  if (!instance) {
    instance = new WebRTCService();
  }
  return instance;
}

export function resetWebRTCService(): void {
  if (instance) {
    instance.closeAllPeers();
    instance = null;
  }
}
