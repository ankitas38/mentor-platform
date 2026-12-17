// web/components/CodeEditor.tsx
"use client";
import Editor from "@monaco-editor/react";
import { useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
const SEND_INTERVAL_MS = 300;
export default function CodeEditor({
  socket,
  initialCode,
  language,
}: {
  socket: Socket;
  initialCode: string;
  language: string;
}) {
  const [value, setValue] = useState(initialCode);
  const remoteValue = useRef<string | null>(null);
  const pending = useRef<string | null>(null);
  const lastSent = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    setValue(initialCode);
  }, [initialCode]);
  useEffect(() => {
    const onRemote = ({ code }: { code: string }) => {
      remoteValue.current = code;
      setValue(code);
    };
    socket.on("code:update", onRemote);
    return () => {
      socket.off("code:update", onRemote);
    };
  }, [socket]);
  function flush() {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (pending.current !== null) {
      socket.emit("code:update", { code: pending.current });
      pending.current = null;
      lastSent.current = Date.now();
    }
  }
  function sendThrottled(code: string) {
    pending.current = code;
    const wait = SEND_INTERVAL_MS - (Date.now() - lastSent.current);
    if (wait <= 0) {
      flush();
    } else if (!timer.current) {
      timer.current = setTimeout(flush, wait);
    }
  }
  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  return (
    <div className="editor-wrap">
      <Editor
        height="100%"
        language={language}
        value={value}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          automaticLayout: true,
          scrollBeyondLastLine: false,
        }}
        onChange={(next) => {
          const code = next ?? "";
            if (code === remoteValue.current) {
            remoteValue.current = null;
            return;
          }
          setValue(code);
          sendThrottled(code);
        }}
      />
    </div>
  );
}