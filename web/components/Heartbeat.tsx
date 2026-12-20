// web/components/Heartbeat.tsx
"use client";

import { useEffect } from "react";
import type { Socket } from "socket.io-client";

// Har 60 second mein server ko ping bhejta hai, taaki connected session timeout na ho
export default function Heartbeat({ socket }: { socket: Socket }) {
  useEffect(() => {
    const id = setInterval(() => {
      socket.emit("session:ping");
    }, 60 * 1000);
    return () => clearInterval(id);
  }, [socket]);

  return null;
}