// web/app/dashboard/page.tsx
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { apiFetch } from "@/lib/api";
type Session = { id: string; title: string; status: string; created_at: string };
type Me = { id: string; role: string; full_name: string; email: string };
export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();
  const [token, setToken] = useState("");
  const [me, setMe] = useState<Me | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [joinInput, setJoinInput] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      const accessToken = data.session?.access_token;
      if (!accessToken) {
        router.push("/login");
        return;
      }
      setToken(accessToken);
      setMe(await apiFetch("/api/me", accessToken));
      setSessions(await apiFetch("/api/sessions/mine", accessToken));
    })().catch((e) => setError((e as Error).message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function createSession() {
    try {
      const s = await apiFetch("/api/sessions", token, {
        method: "POST",
        body: JSON.stringify({ title: "Mentoring session" }),
      });
      router.push(`/session/${s.id}`);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function joinSession() {
    const id = joinInput.trim().split("/").pop() || "";
    if (id) router.push(`/session/${id}`);
  }
  return (
    <main className="page">
      <div className="container">
        <header className="topbar">
          <div>
            <h1 className="title">Dashboard</h1>
            {me && (
              <p className="muted">
                {me.full_name || me.email} <span className="pill">{me.role}</span>
              </p>
            )}
          </div>
        </header>
        {error && <p className="error">{error}</p>}
         <section className="card">
          {me?.role === "mentor" && (
            <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
              <div>
                <h2 className="section-title">Naya session banayein</h2>
                <p className="muted">Session banane ke baad link student ko bhejein.</p>
              </div>
              <button onClick={createSession} className="btn">
                Create new session
              </button>
            </div>
          )}
          {me?.role === "student" && (
            <div>
              <h2 className="section-title">Session join karein</h2>
              <div className="row">
                <input
                  className="input"
                  value={joinInput}
                  onChange={(e) => setJoinInput(e.target.value)}
                  placeholder="Mentor ka session link ya ID paste karein"
                />
                <button onClick={joinSession} className="btn">
                  Join
                </button>
              </div>
            </div>
          )}
        </section>
        <section>
          <h2 className="section-title">My sessions</h2>
          {sessions.length === 0 && <p className="muted">Abhi koi session nahi hai.</p>}
          <div className="session-list">
            {sessions.map((s) => (
              <Link key={s.id} href={`/session/${s.id}`} className="card session-item">
                <div>
                  <p className="session-name">{s.title}</p>
                  <p className="muted">{new Date(s.created_at).toLocaleString()}</p>
                </div>
                <span className={`badge ${s.status}`}>{s.status}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}