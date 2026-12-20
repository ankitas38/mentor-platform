# 1-on-1 Mentor-Student Platform
Real-time platform where a mentor and a student meet in a private 1-on-1 session with
video call, chat and a shared code editor.
## Live demo- Frontend: https://mentor-platform-cwxq.vercel.app- Backend health: https://mentor-platform-st1c.onrender.com/health
## Features- Supabase auth with Mentor and Student roles- Session create, join via link, start and end, with authorization checks- Real-time shared code editor (Monaco) with throttling and last-write-wins sync- Real-time chat stored in PostgreSQL, with history- 1-on-1 WebRTC video call with mic and camera toggle- Profile menu, dark and light theme, profile page
## Tech stack- Frontend: Next.js, React, TypeScript, Tailwind CSS, Monaco Editor- Backend: Node.js, Express 5, Socket.io- Database and auth: Supabase (PostgreSQL)- Video: WebRTC with STUN- Deployment: Vercel (frontend), Render (backend)
## Local setup
1. git clone <repo-url>
2. cd server && npm install && create .env && npm run dev
3. cd web && npm install && create .env.local && npm run dev
4. Open http://localhost:3000
## Known limitations- Video uses STUN only. Strict corporate or college networks need a TURN server.- Concurrent edits use last-write-wins.- No recording, no group calls, no screen sharing (MVP scope).