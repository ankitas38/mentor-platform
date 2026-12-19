// web/lib/api.ts
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://mentor-platform-st1c.onrender.com";

export async function apiFetch(path: string, token: string, init: RequestInit = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}