// server/src/routes/sessions.js
import { Router } from "express";
import { pool } from "../lib/db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
const router = Router();
router.use(requireAuth); // is file ke sab routes ke liye login zaroori hai
// POST /api/sessions  -> Mentor new session banata hai
router.post("/", requireRole("mentor"), async (req, res) => {
  const title = String(req.body.title || "Mentoring session").slice(0, 120);
  const language = String(req.body.language || "javascript");
  const { rows } = await pool.query(
    "insert into sessions (mentor_id, title, language) values ($1, $2, $3) returning *",
    [req.user.id, title, language]
  );
  res.status(201).json(rows[0]);
});
// GET /api/sessions/mine -> is user ke sab sessions (mentor ya student dono)
router.get("/mine", async (req, res) => {
  const { rows } = await pool.query(
    `select * from sessions
      where mentor_id = $1 or student_id = $1
      order by created_at desc`,
    [req.user.id]
  );
  res.json(rows);
});
// GET /api/sessions/:id -> sirf session ke participants dekh sakte hain
router.get("/:id", async (req, res) => {
  const { rows } = await pool.query(
    `select * from sessions
      where id = $1 and (mentor_id = $2 or student_id = $2)`,
    [req.params.id, req.user.id]
  );
  if (!rows[0]) return res.status(404).json({ error: "Session not found" });
  res.json(rows[0]);
});
// POST /api/sessions/:id/start -> Mentor session start karta hai
router.post("/:id/start", requireRole("mentor"), async (req, res) => {
  const { rows } = await pool.query(
    `update sessions
        set status = 'active', started_at = coalesce(started_at, now()), updated_at = now()
      where id = $1 and mentor_id = $2 and status = 'waiting'
       returning *`,
    [req.params.id, req.user.id]
  );
  if (!rows[0]) return res.status(404).json({ error: "Cannot start this session" });
  res.json(rows[0]);
});
// POST /api/sessions/:id/join -> Student link se session join karta hai
router.post("/:id/join", requireRole("student"), async (req, res) => {
  const { rows } = await pool.query(
    `update sessions
        set student_id = $2,
            status = 'active',
            started_at = coalesce(started_at, now()),
            updated_at = now()
      where id = $1
        and status <> 'ended'
        and (student_id is null or student_id = $2)
      returning *`,
    [req.params.id, req.user.id]
  );
  if (!rows[0]) return res.status(404).json({ error: "Session not available" });
  res.json(rows[0]);
});
// POST /api/sessions/:id/end -> Sirf session ka mentor end kar sakta hai
router.post("/:id/end", requireRole("mentor"), async (req, res) => {
  const { rows } = await pool.query(
    `update sessions
        set status = 'ended', ended_at = now(), updated_at = now()
      where id = $1 and mentor_id = $2 and status <> 'ended'
      returning *`,
    [req.params.id, req.user.id]
  );
  if (!rows[0]) return res.status(404).json({ error: "Session not found or already ended" });
  req.app.get("io").to(`session:${rows[0].id}`).emit("session:ended", { reason: "mentor" });
  const room = `session:${rows[0].id}`;
  req.app.get("io").to(room).emit("session:ended", { reason: "mentor" });
  req.app.get("io").in(room).socketsLeave(room);
  res.json(rows[0]);
});
// GET /api/sessions/:id/messages -> chat history (sirf participants ke liye)
router.get("/:id/messages", async (req, res) => {
  const { rows } = await pool.query(
    `select m.id, m.sender_id, m.content, m.created_at
       from messages m
       join sessions s on s.id = m.session_id
      where m.session_id = $1
        and (s.mentor_id = $2 or s.student_id = $2)
      order by m.created_at asc
      limit 500`,
    [req.params.id, req.user.id]
  );
  res.json(rows);
});
export default router;