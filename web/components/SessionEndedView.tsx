// web/components/SessionEndedView.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

type Session = {
  id: string;
  title: string;
  status: string;
  created_at: string;
};

export default function SessionEndedView({
  token,
  role,
  notice,
}: {
  token: string;
  role: string;
  notice: string;
}) {
  const router = useRouter();
  const [joinInput, setJoinInput] = useState("");
  const [history, setHistory] = useState<Session[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    apiFetch("/api/sessions/mine", token)
      .then((rows: Session[]) => setHistory(rows.slice(0, 5)))
      .catch((e) => setError((e as Error).message));
  }, [token]);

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
            <h1 className="title">Session ended</h1>
            <p className="muted">
              {role === "mentor"
                ? "Naya session banayein."
                : "Naya session join karein."}
            </p>
          </div>
        </header>

        {notice && <p className="notice">{notice}</p>}
        {error && <p className="error">{error}</p>}

        <section className="card">
          {role === "mentor" ? (
            <>
              <h2 className="section-title">Create a new session</h2>
              <button className="btn" onClick={createSession}>
                Create new session
              </button>
            </>
          ) : (
            <>
              <h2 className="section-title">Join a new session</h2>
              <div className="row">
                <input
                  className="input"
                  value={joinInput}
                  onChange={(e) => setJoinInput(e.target.value)}
                  placeholder="Paste session link or ID"
                />
                <button className="btn" onClick={joinSession}>
                  Join
                </button>
              </div>
            </>
          )}
        </section>

        <section>
          <h2 className="section-title">Previous sessions (latest 5)</h2>
          {history.length === 0 && <p className="muted">No session history yet.</p>}
          <div className="session-list">
            {history.map((s) => (
              <div key={s.id} className="card session-item">
                <div>
                  <p className="session-name">{s.title}</p>
                  <p className="muted">{new Date(s.created_at).toLocaleString()}</p>
                </div>
                <span className={`badge ${s.status}`}>{s.status}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}