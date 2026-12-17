# 1-on-1 Mentor-Student Platform
A real-time web platform where a mentor and a student meet in a private 1-on-1 session
with video call, chat and a shared code editor.
## Live demo- Frontend: https://your-app.vercel.app- Backend health: https://your-api.onrender.com/health
## Features- Supabase authentication with Mentor and Student roles- Session create, join via link, start and end, with authorization checks- Real-time shared code editor (Monaco) with throttling and last-write-wins sync- Real-time chat stored in PostgreSQL- 1-on-1 WebRTC video call with mic and camera toggle
## Tech stack- Frontend: Next.js, React, TypeScript, Tailwind CSS, Monaco Editor- Backend: Node.js, Express 5, Socket.io- Database and auth: Supabase (PostgreSQL)- Video: WebRTC with public STUN servers- Deployment: Vercel (frontend), Render (backend)
## Architecture
(Add the architecture diagram image here.)
## Database
users, profiles, sessions, messages, code_snapshots (optional)
## Local setup
1. git clone <repo>
2. cd server && npm install && create server/.env (see .env.example) && npm run dev
3. cd web && npm install && create web/.env.local && npm run dev
4. Open http://localhost:3000
## Known limitations- Video uses STUN only. Some strict corporate or college networks need a TURN server.- Concurrent edits use last-write-wins, so simultaneous edits to the same line can overwrite each other.- No recording, no group calls, no screen sharing (by design, MVP scope).
## Future improvements- TURN server, session recording, code execution sandbox, operational transform or CRDT.