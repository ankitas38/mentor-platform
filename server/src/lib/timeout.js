// server/src/lib/timeout.js
import { pool } from "./db.js";
// Default 120 minutes, .env mein SESSION_TIMEOUT_MINUTES se change ho sakta hai
const LIMIT_MINUTES = Number(process.env.SESSION_TIMEOUT_MINUTES || 120);
const CHECK_EVERY_MS = 60 * 1000; // har minute check
export function startTimeoutWatcher(io) {
  setInterval(async () => {
    try {
      const { rows } = await pool.query(
        `update sessions
            set status = 'ended', ended_at = now()
          where status <> 'ended'
            and updated_at < now() - make_interval(mins => $1)
        returning id`,
        [LIMIT_MINUTES]
      );
      rows.forEach((r) => {
        io.to(`session:${r.id}`).emit("session:ended", { reason: "timeout" });
        io.in(`session:${r.id}`).socketsLeave(`session:${r.id}`);
      });
    } catch (err) {
      console.error("Timeout watcher error:", err);
    }
  }, CHECK_EVERY_MS);
}