// web/app/session/[id]/page.tsx
"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Socket } from "socket.io-client";
import { createClient } from "@/lib/supabase/client";
import { apiFetch } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import CodeEditor from "@/components/CodeEditor";
import Chat from "@/components/Chat";
import VideoCall from "@/components/VideoCall";
import InviteBox from "@/components/InviteBox";
import Heartbeat from "@/components/Heartbeat";
import SessionEndedView from "@/components/SessionEndedView";
const LANGUAGES = ["javascript", "typescript", "python", "java", "cpp", "html", "css", "json"];
type Me = { id: string; role: string };
function SessionPageContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const supabase = createClient();
  const [token, setToken] = useState("");
  const [me, setMe] = useState<Me | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [status, setStatus] = useState("Connecting...");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [view, setView] = useState<"live" | "ended">("live");
  const [showPopup, setShowPopup] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    let s: Socket | null = null;
    let cancelled = false;
    setView("live");
    setNotice("");
    setShowPopup(false);
    const onConnect = () => {
      setStatus("Connected");
      s?.emit("session:join", { sessionId: id }, (res: any) => {
        if (!res.ok) {
          setNotice(res.error);
          setView("ended");
          return;
           }
        setCode(res.code);
        setLanguage(res.language);
      });
    };
    const onDisconnect = () => setStatus("Reconnecting...");
    const onLanguage = ({ language: lang }: { language: string }) => setLanguage(lang);
    const onEnded = () => {
      setStatus("Session ended");
      setShowPopup(true);
    };
    (async () => {
      const { data } = await supabase.auth.getSession();
      const accessToken = data.session?.access_token;
      if (!accessToken) {
        router.push("/login");
        return;
      }
      if (cancelled) return;
      setToken(accessToken);
      const profile = await apiFetch("/api/me", accessToken);
      if (cancelled) return;
      setMe(profile);
      if (profile.role === "student") {
        await apiFetch(`/api/sessions/${id}/join`, accessToken, { method: "POST" });
      }
      if (cancelled) return;
      s = getSocket(accessToken);
      s.on("connect", onConnect);
      s.on("disconnect", onDisconnect);
      s.on("code:language", onLanguage);
      s.on("session:ended", onEnded);
      setSocket(s);
      s.connect();
    })().catch((e) => {
      if (cancelled) return;
      setNotice((e as Error).message);
      setView("ended");
    });
    return () => {
      cancelled = true;
      if (s) {
        s.off("connect", onConnect);
        s.off("disconnect", onDisconnect);
        s.off("code:language", onLanguage);
        s.off("session:ended", onEnded);
        s.disconnect();
      }
    };
  }, [id]);
  async function endSession() {
    try {
      await apiFetch(`/api/sessions/${id}/end`, token, { method: "POST" });
      setStatus("Session ended");
      setShowPopup(true);
    } catch (e) {
      setNotice((e as Error).message);
    }
  }
  function closePopup() {
    setShowPopup(false);
    socket?.disconnect();
    setView("ended");
  }
  if (view === "ended") {
    return <SessionEndedView token={token} role={me?.role ?? "student"} notice={notice} />;
  }
  if (!socket || !me) {
    return (
      <main className="page-center">
        <div className="card">
          <p className="muted">{status}</p>
        </div>
      </main>
        );
  }
  const inviteLink =
    typeof window !== "undefined" ? `${window.location.origin}/session/${id}` : "";
  return (
    <>
      <div className="session-layout">
        <Heartbeat socket={socket} />
        <section className="session-main">
          <header className="card session-header">
            <div className="header-text">
              <h1 className="title-sm">Session | {status}</h1>
              {me.role === "mentor" && <InviteBox link={inviteLink} />}
            </div>
            <div className="row">
              <select
                className="input select-sm"
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  socket.emit("code:language", { language: e.target.value });
                }}
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              {me.role === "mentor" && (
                <button className="btn btn-danger" onClick={endSession}>
                  End session
                </button>
              )}
            </div>
          </header>
          {notice && <p className="error">{notice}</p>}
          <CodeEditor socket={socket} initialCode={code} language={language} />
          <VideoCall socket={socket} isMentor={me.role === "mentor"} />
        </section>
        <aside className="card chat-panel">
          <Chat socket={socket} myId={me.id} sessionId={id} token={token} />
        </aside>
      </div>
      {showPopup && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2 className="title-sm">Session ended</h2>
            <p className="muted">This session has been ended. You can join or create a new one.</p>
            <button className="btn btn-block" onClick={closePopup}>
              OK
            </button>
          </div>
        </div>
      )}
    </>
  );
}
export default function SessionPage() {
  return (
    <Suspense
      fallback={
        <main className="page-center">
          <div className="card">
            <p className="muted">Loading session...</p>
          </div>
        </main>
      }
    >
      <SessionPageContent />
    </Suspense>
  )
}