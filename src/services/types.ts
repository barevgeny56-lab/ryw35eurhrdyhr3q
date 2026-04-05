/**
 * SecureM5 - Service Layer Shared Types
 */

// WebRTC service types
export interface WebRTCPeerRequest {
  peerId: string;
  peerName: string;
}

export interface WebRTCOfferParams {
  from: string;
  roomId: string;
  to: string;
  sdp: RTCSessionDescriptionInit;
}

export interface WebRTCAnswerParams {
  from: string;
  to: string;
  sdp: RTCSessionDescriptionInit;
}

export interface WebRTCCandidateParams {
  from: string;
  to: string;
  candidate: RTCIceCandidateInit;
}

// Signaling service types
export interface SignalingConfig {
  url: string;
  pingInterval?: number;
  reconnectTimeout?: number;
}

export interface SignalingCallbacks {
  onmessage?: (data: Record<string, any>) => void;
  onopen?: () => void;
  onclose?: (reason: string) => void;
  onerror?: (error: string) => void;
}
