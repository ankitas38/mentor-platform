# 1-on-1 Mentor-Student Platform
A real-time web platform where a mentor and a student meet in a private 1-on-1 session.
The session includes a shared code editor, live chat, a WebRTC video call, and session
management with role-based access.
## Live demo- Frontend (Vercel): https://mentor-platform-cwxq.vercel.app- Backend health check (Render): https://mentor-platform-st1c.onrender.com/health- Demo video: <add YouTube unlisted link here>
Note: The backend is on the Render free plan. The first request can take about 50 seconds
if the server was sleeping.
## Features- Authentication with Supabase (signup, login, logout)- Two roles: Mentor and Student, with protected routes- Mentor creates a session. Student joins with the invite link.- Session status: waiting, active, ended. Mentor can end the session.- Real-time shared code editor (Monaco) with language selection- Real-time chat with timestamps, saved in PostgreSQL, with message history- 1-on-1 WebRTC video call with mic and camera toggle- Presence handling: peer leave event, rejoin after refresh, session timeout for inactive sessions- Profile menu, profile page, and dark and light theme
## Tech stack- Frontend: Next.js (React, TypeScript), Tailwind CSS, Monaco Editor, Socket.io client- Backend: Node.js, Express 5, Socket.io- Database and auth: Supabase (PostgreSQL, Auth)- Video and audio: WebRTC with a public STUN server- Deployment: Vercel (frontend), Render (backend)
## Architecture
See docs/architecture.png and docs/er-diagram.png.- The browser talks to the backend with REST for session data and Socket.io for real-time events.- Video and audio go directly between the two browsers (peer to peer). The server only relays
  signaling messages (SDP offer, SDP answer, and ICE candidates).- Every REST call and every socket connection is verified with the Supabase JWT.
## Database
Tables: users, profiles, sessions, messages, code_snapshots (optional).
The schema is in db/schema.sql.

## Project structure
```
mentor-platform/
  db/schema.sql
  server/        Express + Socket.io backend
  web/           Next.js frontend
  docs/          diagrams

```

## Architecture
![Architecture](docs/architecture.svg)

## Database (ER diagram)
![ER diagram](docs/er-diagram.svg)

## Run locally

1. Clone the repository.
2. Backend:
   cd server
   npm install
   Create server/.env with PORT, CLIENT_URL, DATABASE_URL, SUPABASE_URL,
   SUPABASE_SERVICE_ROLE_KEY, SESSION_TIMEOUT_MINUTES.
   npm run dev
3. Frontend:
   cd web
   npm install
   Create web/.env.local with NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
   NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SOCKET_URL.
   npm run dev
   4. Open http://localhost:3000
Never commit .env or .env.local files.

## How to test with two users

1. Sign up one account as Mentor and one as Student.
2. Mentor logs in on the normal browser and creates a session.
3. Student logs in on an incognito window or phone and opens the invite link.
4. Both users see Connected, and the editor, chat, and video work.
## Known limitations- Video uses a public STUN server only. Some strict corporate or college networks need a TURN server.- Concurrent edits on the same line use last-write-wins, so one edit can overwrite another.- No recording, no group calls, and no screen sharing (MVP scope).- Camera can be used by one application at a time. Two windows on the same laptop may not both get the camera.
## Future improvements- TURN server for strict networks- Operational transform or CRDT for conflict-free editing- Session recording and code execution sandbox- AI code suggestions