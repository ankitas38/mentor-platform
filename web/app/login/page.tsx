// web/app/login/page.tsx
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"mentor" | "student">("student");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // "Create new account" se aaye ho to signup mode kholo
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "signup") setMode("signup");
  }, []);
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: { data: { role, full_name: fullName } },
          });
           setLoading(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }
  return (
    <main className="page-center">
      <form onSubmit={handleSubmit} className="card auth-card">
        <div>
          <h1 className="title">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="muted">
            {mode === "login"
              ? "Login karke apna session join karein"
              : "Apna role chuniye aur account banayein"}
          </p>
        </div>
        {mode === "signup" && (
          <>
            <span className="field-label">Full name</span>
            <input
              className="input"
              placeholder="Apna naam likhein"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <span className="field-label">Main hoon</span>
            <div className="role-toggle">
              <button
                type="button"
                className={role === "student" ? "active" : ""}
                onClick={() => setRole("student")}
              >
                Student
              </button>
              <button
                type="button"
                className={role === "mentor" ? "active" : ""}
                onClick={() => setRole("mentor")}
              >
                Mentor
              </button>
            </div>
          </>
        )}
        <span className="field-label">Email</span>
        <input
          type="email"
          className="input"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <span className="field-label">Password</span>
        <input
          type="password"
          className="input"
          placeholder="Minimum 6 characters"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="error">{error}</p>}
        <button className="btn btn-block" disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
        </button>
        <button
          type="button"
           className="link-btn"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
        >
          {mode === "login" ? "New here? Sign up" : "Already have an account? Login"}
        </button>
      </form>
    </main>
  );
}