// web/app/profile/page.tsx
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { apiFetch } from "@/lib/api";
type Me = {
  id: string;
  role: string;
  full_name: string;
  email: string;
  created_at: string;
};
type Session = {
  id: string;
  title: string;
  status: string;
  created_at: string;
};
export default function ProfilePage() {
  const router = useRouter();
  const supabase = createClient();
  const [me, setMe] = useState<Me | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        router.push("/login");
        return;
      }
      const [profile, list] = await Promise.all([
        apiFetch("/api/me", token),
        apiFetch("/api/sessions/mine", token),
      ]);
      setMe(profile);
      setSessions(list);
    })().catch((e) => setError((e as Error).message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const total = sessions.length;
  const active = sessions.filter((s) => s.status === "active").length;
  const ended = sessions.filter((s) => s.status === "ended").length;
  const name = me?.full_name || me?.email || "";
  const initial = name ? name.charAt(0).toUpperCase() : "?";
  const memberSince = me?.created_at
    ? new Date(me.created_at).toLocaleDateString()
    : "-";
  return (
    <main className="page">
      <div className="container">
        <header className="topbar">
          <h1 className="title">My profile</h1>
        </header>
        {error && <p className="error">{error}</p>}
        <section className="card profile-hero">
          <div className="avatar avatar-lg">{initial}</div>
          <div className="profile-info">
            <h2 className="title-sm">{me?.full_name || "Your name"}</h2>
            <p className="muted">{me?.email}</p>
            <div className="row">
              {me && <span className="pill">{me.role}</span>}
              <span className="muted">Member since {memberSince}</span>
               </div>
          </div>
          <div className="row">
            <Link href="/dashboard" className="btn btn-ghost">
              Dashboard
            </Link>
            <Link href="/settings" className="btn">
              Settings
            </Link>
          </div>
        </section>
        <section className="stats">
          <div className="card stat">
            <p className="stat-num">{total}</p>
            <p className="muted">Total sessions</p>
          </div>
          <div className="card stat">
            <p className="stat-num">{active}</p>
            <p className="muted">Active</p>
          </div>
          <div className="card stat">
            <p className="stat-num">{ended}</p>
            <p className="muted">Ended</p>
          </div>
        </section>
        <section>
          <h2 className="section-title">Recent sessions (latest 5)</h2>
          {sessions.length === 0 && <p className="muted">Abhi koi session nahi hai.</p>}
          <div className="session-list">
            {sessions.slice(0, 5).map((s) => (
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