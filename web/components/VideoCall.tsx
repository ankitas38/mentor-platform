// web/components/VideoCall.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";

const ICE_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

export default function VideoCall({
  socket,
  isMentor,
}: {
  socket: Socket;
  isMentor: boolean;
}) {
  const localVideo = useRef<HTMLVideoElement>(null);
  const remoteVideo = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let connection: RTCPeerConnection | null = null;
    let localStream: MediaStream | null = null;
    let cancelled = false;

    // Pehle camera + mic try karo. Camera fail ho to sirf mic. Dono fail ho to null.
    const mediaReady: Promise<MediaStream | null> = (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return null;
        }
        localStream = s;
        streamRef.current = s;
        if (localVideo.current) localVideo.current.srcObject = s;
        return s;
      } catch (err) {
        const reason = (err as Error).name;
        try {
          const s = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (cancelled) {
            s.getTracks().forEach((t) => t.stop());
            return null;
          }
          localStream = s;
          streamRef.current = s;
          setError(`Camera busy hai (${reason}). Sirf audio chal raha hai.`);
          return s;
        } catch {
          if (!cancelled) {
            setError(`Camera aur mic band hain (${reason}). Browser permission allow karein.`);
          }
          return null;
        }
      }
    })();

    // Connection hamesha banega. Jo track nahi hai uske liye recvonly transceiver add hota hai.
    function build(s: MediaStream | null) {
      connection?.close();
      const c = new RTCPeerConnection(ICE_CONFIG);
      const hasVideo = !!s && s.getVideoTracks().length > 0;
      const hasAudio = !!s && s.getAudioTracks().length > 0;

      if (s) s.getTracks().forEach((track) => c.addTrack(track, s));
      if (!hasVideo) c.addTransceiver("video", { direction: "recvonly" });
      if (!hasAudio) c.addTransceiver("audio", { direction: "recvonly" });

      c.onicecandidate = (e) => {
        if (e.candidate) socket.emit("webrtc:signal", { type: "ice", payload: e.candidate });
      };
      c.ontrack = (e) => {
        if (remoteVideo.current) remoteVideo.current.srcObject = e.streams[0];
      };
      connection = c;
      return c;
    }

    const onPeerJoined = async () => {
      const s = await mediaReady;
      const c = build(s);
      if (isMentor) {
        const offer = await c.createOffer();
        await c.setLocalDescription(offer);
        socket.emit("webrtc:signal", { type: "offer", payload: offer });
      }
    };

    const onSignal = async ({ type, payload }: { type: string; payload: any }) => {
      const s = await mediaReady;
      const c = connection ?? build(s);
      try {
        if (type === "offer") {
          await c.setRemoteDescription(payload);
          const answer = await c.createAnswer();
          await c.setLocalDescription(answer);
          socket.emit("webrtc:signal", { type: "answer", payload: answer });
        } else if (type === "answer") {
          await c.setRemoteDescription(payload);
        } else if (type === "ice") {
          await c.addIceCandidate(payload);
        }
      } catch (err) {
        console.warn("WebRTC signaling error:", err);
      }
    };

    const onPeerLeft = () => {
      if (remoteVideo.current) remoteVideo.current.srcObject = null;
    };

    socket.on("peer:joined", onPeerJoined);
    socket.on("webrtc:signal", onSignal);
    socket.on("peer:left", onPeerLeft);

    return () => {
      cancelled = true;
      socket.off("peer:joined", onPeerJoined);
      socket.off("webrtc:signal", onSignal);
      socket.off("peer:left", onPeerLeft);
      connection?.close();
      localStream?.getTracks().forEach((t) => t.stop());
    };
  }, [socket, isMentor]);

  function toggle(kind: "audio" | "video") {
    const s = streamRef.current;
    if (!s) return;
    if (kind === "audio") {
      const next = !micOn;
      s.getAudioTracks().forEach((t) => (t.enabled = next));
      setMicOn(next);
    } else {
      const next = !camOn;
      s.getVideoTracks().forEach((t) => (t.enabled = next));
      setCamOn(next);
    }
  }

  return (
    <div className="card video-card">
      <div className="video-grid">
        {/* Local box: buttons aur error sirf yahin */}
        <div className="video-box">
          <video ref={localVideo} autoPlay muted playsInline className="video" />

          <div className="video-controls">
            <button className="btn" onClick={() => toggle("audio")}>
              {micOn ? "Mute mic" : "Unmute mic"}
            </button>
            <button className="btn" onClick={() => toggle("video")}>
              {camOn ? "Camera off" : "Camera on"}
            </button>
          </div>

          {error && (
            <p className="video-error" title={error}>
              {error}
            </p>
          )}

          <span className="video-label">You</span>
        </div>

        {/* Peer box: koi button nahi */}
        <div className="video-box">
          <video ref={remoteVideo} autoPlay playsInline className="video" />
          <span className="video-label">Peer</span>
        </div>
      </div>
    </div>
  );
}