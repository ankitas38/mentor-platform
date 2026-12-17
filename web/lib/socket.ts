// web/lib/socket.ts
import { io, Socket } from "socket.io-client";
let socket: Socket | null = null;
// Ek hi socket connection poore app mein reuse hota hai
export function getSocket(token: string): Socket {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL!, {
      autoConnect: false,
      transports: ["websocket"],
    });
  }
  socket.auth = { token };
  return socket;
}