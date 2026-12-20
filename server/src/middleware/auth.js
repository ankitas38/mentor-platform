// server/src/middleware/auth.js
import { supabase } from "../lib/supabase.js";
import { pool } from "../lib/db.js";
// Checks the Supabase JWT sent in the Authorization header
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing token" });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
   req.user = { id: data.user.id, email: data.user.email };
  next();
}
// Allows the request only if the logged-in user has the given role
export function requireRole(role) {
  return async (req, res, next) => {
    const { rows } = await pool.query(
      "select role from profiles where user_id = $1",
      [req.user.id]
    );
    if (rows[0]?.role !== role) {
      return res.status(403).json({ error: `Only ${role}s can do this` });
    }
    next();
  };
}