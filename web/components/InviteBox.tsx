// web/components/InviteBox.tsx
"use client";
import { useState } from "react";
export default function InviteBox({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // Fallback for browsers where the Clipboard API is blocked
      const textarea = document.createElement("textarea");
      textarea.value = link;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    setCopied(true);
     setTimeout(() => setCopied(false), 2000);
  }
  return (
    <div className="invite-box" title={link}>
      <code className="invite-link">{link}</code>
      <button className="btn btn-small" onClick={copyLink}>
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}