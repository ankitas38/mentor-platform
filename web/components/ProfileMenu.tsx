// web/components/ProfileMenu.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { apiFetch } from "@/lib/api";

type Me = { id: string; role: string; full_name: string; email: string };

export default function ProfileMenu() {
  const router = useRouter();
  const supabase = createClient();
  const [me, setMe] = useState<Me | null>(null);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      if (!session) {
        setMe(null);
        return;
      }

      // Turant avatar dikhane ke liye session ka email use karo
      setMe({
        id: session.user.id,
        role: "",
        full_name: "",
        email: session.user.email ?? "",
      });

      // Phir backend se naam aur role lo
      try {
        const profile = await apiFetch("/api/me", session.access_token);
        if (profile) setMe(profile);
      } catch {
        // Backend fail ho to email wala avatar hi rehne do
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (!me) return null;

  const name = me.full_name || me.email;
  const initial = (name || "?").charAt(0).toUpperCase();

  async function logout() {
    await supabase.auth.signOut();
    setOpen(false);
    router.push("/login");
    router.refresh();
  }

  async function createAccount() {
    await supabase.auth.signOut();
    setOpen(false);
    router.push("/login?mode=signup");
    router.refresh();
  }

  return (
    <div className="profile-menu" ref={ref}>
      <button
        className="avatar"
        style={{ width: 40, height: 40, fontSize: 16 }}
        onClick={() => setOpen(!open)}
        aria-label="Open profile menu"
      >
        {initial}
      </button>

      {open && (
        <div className="dropdown">
          <div className="dropdown-head">
            <p className="dropdown-name">{name}</p>
            <p className="muted">{me.email}</p>
            {me.role && <span className="pill">{me.role}</span>}
          </div>

          <Link href="/profile" className="dropdown-item" onClick={() => setOpen(false)}>
            My profile
          </Link>
          <Link href="/settings" className="dropdown-item" onClick={() => setOpen(false)}>
            Settings
          </Link>
          <button className="dropdown-item" onClick={createAccount}>
            Create new account
          </button>
          <button className="dropdown-item danger" onClick={logout}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
}