// server/src/socket.js
import { pool } from "./lib/db.js";
import { supabase } from "./lib/supabase.js";
const ALLOWED_LANGUAGES = ["javascript", "typescript", "python", "java", "cpp", "html", "css", "json"];
const MAX_CHAT_LENGTH = 1000;
const MAX_CODE_LENGTH = 200000;
export function registerSocketHandlers(io) {
  // 1) Har socket connection ko Supabase JWT se verify karo
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Unauthorized"));
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) return next(new Error("Unauthorized"));
    socket.userId = data.user.id;
    socket.data.userId = data.user.id; // fetchSockets ke liye zaroori
    next();
  });
  io.on("connection", (socket) => {
    // 2) Session room join karna (sirf mentor ya student of that session)
    socket.on("session:join", async ({ sessionId } = {}, ack) => {
      try {
        const { rows } = await pool.query(
          `select * from sessions
            where id = $1
              and status <> 'ended'
              and (mentor_id = $2 or student_id = $2)`,
          [sessionId, socket.userId]
        );
        if (!rows[0]) {
          return ack?.({ ok: false, error: "Not allowed or session has ended" });
        }
        const room = `session:${sessionId}`;
        // Refresh case: same user ka purana socket hata do
        const sockets = await io.in(room).fetchSockets();
        for (const s of sockets) {
          if (s.data.userId === socket.userId) {
            s.disconnect(true);
          }
        }
        // 1-on-1 only: doosre users ginein
        const others = sockets.filter((s) => s.data.userId !== socket.userId);
        if (others.length >= 2) {
          return ack?.({ ok: false, error: "Session is full (1-on-1 only)" });
        }
        socket.join(room);
        socket.data.sessionId = sessionId;
        io.to(room).emit("peer:joined", { userId: socket.userId });
        ack?.({ ok: true, code: rows[0].code, language: rows[0].language });
      } catch (err) {
        console.error("session:join error:", err);
        ack?.({ ok: false, error: "Server error" });
      }
    });
    // 3) Code sync (last-write-wins). Client throttle karke bhejta hai.
    socket.on("code:update", async ({ code } = {}) => {
      const sid = socket.data.sessionId;
      if (!sid || typeof code !== "string" || code.length > MAX_CODE_LENGTH) return;
      socket.to(`session:${sid}`).emit("code:update", { code, from: socket.userId });
      await pool.query(
        "update sessions set code = $2, updated_at = now() where id = $1",
        [sid, code]
      );
    });
    // 4) Language change sync
    socket.on("code:language", async ({ language } = {}) => {
      const sid = socket.data.sessionId;
      if (!sid || !ALLOWED_LANGUAGES.includes(language)) return;
      await pool.query(
         "update sessions set language = $2, updated_at = now() where id = $1",
        [sid, language]
      );
      socket.to(`session:${sid}`).emit("code:language", { language });
    });
    // 5) Chat messages
    socket.on("chat:send", async ({ content } = {}) => {
      const sid = socket.data.sessionId;
      const text = typeof content === "string" ? content.trim().slice(0, MAX_CHAT_LENGTH) : "";
      if (!sid || !text) return;
      const { rows } = await pool.query(
        `insert into messages (session_id, sender_id, content)
         values ($1, $2, $3)
         returning id, sender_id, content, created_at`,
        [sid, socket.userId, text]
      );
      await pool.query("update sessions set updated_at = now() where id = $1", [sid]);
      io.to(`session:${sid}`).emit("chat:message", rows[0]);
    });
    // 6) WebRTC signaling relay
    socket.on("webrtc:signal", ({ type, payload } = {}) => {
      const sid = socket.data.sessionId;
      if (!sid) return;
      socket.to(`session:${sid}`).emit("webrtc:signal", { type, payload });
    });
        // 6) WebRTC signaling relay
    socket.on("webrtc:signal", ({ type, payload } = {}) => {
      const sid = socket.data.sessionId;
      if (!sid) return;
      socket.to(`session:${sid}`).emit("webrtc:signal", { type, payload });
    });

    // 7) Heartbeat: connected session ka updated_at refresh karo, taaki timeout na ho
    socket.on("session:ping", async () => {
      const sid = socket.data.sessionId;
      if (!sid) return;
      await pool.query(
        "update sessions set updated_at = now() where id = $1 and status <> 'ended'",
        [sid]
      );
    });

    // 8) Disconnect hone par doosre user ko batao
    // "disconnecting" mein socket abhi bhi rooms mein hota hai
    socket.on("disconnecting", () => {
      const sid = socket.data.sessionId;
      if (sid) socket.to(`session:${sid}`).emit("peer:left", { userId: socket.userId });
    });
  });
}