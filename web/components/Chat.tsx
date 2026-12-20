// web/components/Chat.tsx
"use client";
import { useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { apiFetch } from "@/lib/api";
type Message = {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
  system?: boolean;
};
export default function Chat({
  socket,
  myId,
  sessionId,
  token,
}: {
  socket: Socket;
  myId: string;
  sessionId: string;
  token: string;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
     apiFetch(`/api/sessions/${sessionId}/messages`, token)
      .then((rows: Message[]) => setMessages(rows))
      .catch((err) => console.error(err));
    const onMessage = (m: Message) => setMessages((prev) => [...prev, m]);
    // Server har join par sabko event bhejta hai, isliye apna event ignore karte hain
    const onPeerJoined = ({ userId }: { userId: string }) => {
      if (userId === myId) return;
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          sender_id: "",
          content: "A participant joined the session",
          created_at: new Date().toISOString(),
          system: true,
        },
      ]);
    };
    socket.on("chat:message", onMessage);
    socket.on("peer:joined", onPeerJoined);
    return () => {
      socket.off("chat:message", onMessage);
      socket.off("peer:joined", onPeerJoined);
    };
  }, [socket, sessionId, token, myId]);
  // Naya message aaye to neeche scroll karo
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);
  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    socket.emit("chat:send", { content: text.trim() });
    setText("");
  }
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h2 className="section-title" style={{ margin: 0 }}>
          Chat
        </h2>
        <span className="muted">{messages.length} messages</span>
      </div>
      <div className="chat-messages" ref={listRef}>
        {messages.map((m) =>
          m.system ? (
            <p key={m.id} className="system">
              {m.content}
            </p>
          ) : (
            <div
              key={m.id}
              className={`bubble ${m.sender_id === myId ? "me" : "other"}`}
            >
              <p>{m.content}</p>
              <time>
                {new Date(m.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
            </div>
          )
        )}
      </div>
      <form onSubmit={send} className="row">
        <input
          className="input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
        />
        <button className="btn">Send</button>
      </form>
       </>
  );
}