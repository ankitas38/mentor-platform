// server/src/index.js
import "dotenv/config"; // MUST be the first import so env vars load before other files
import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import { pool } from "./lib/db.js";
import { requireAuth } from "./middleware/auth.js";
import sessionRoutes from "./routes/sessions.js";
import { registerSocketHandlers } from "./socket.js";
import { startTimeoutWatcher } from "./lib/timeout.js";

// CLIENT_URL can contain multiple origins separated by commas
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const app = express();
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

// Current logged-in user + role
app.get("/api/me", requireAuth, async (req, res) => {
  const { rows } = await pool.query(
    `select u.id, p.role, p.full_name, u.email, u.created_at
       from profiles p
       join users u on u.id = p.user_id
      where p.user_id = $1`,
    [req.user.id]
  );
  res.json(rows[0] ?? null);
});

app.use("/api/sessions", sessionRoutes);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: allowedOrigins } });
app.set("io", io); // routes ko socket instance dene ke liye

registerSocketHandlers(io);
startTimeoutWatcher(io);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});