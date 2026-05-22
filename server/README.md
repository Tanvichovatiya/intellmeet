# Intellmeet API

Production-oriented Node.js + Express backend for Intellmeet (F-01 through F-07).

## Architecture

```
src/
├── config/       # env, db, redis, cloudinary, passport
├── models/       # Mongoose schemas
├── services/     # business logic (auth, meetings, AI, cache)
├── controllers/  # HTTP handlers
├── routes/       # REST API
├── middleware/   # auth, RBAC, rate limit, validation
├── socket/       # Socket.io (WebRTC signaling, chat, notifications)
├── validators/
└── utils/
```

## Quick start

```bash
cd server
cp .env.example .env   # fill in values
npm install
npm run dev
```

Health check: `GET http://localhost:5000/api/health`

## Feature map

| ID | Feature | API / Real-time |
|----|---------|-----------------|
| F-01 | Auth & profiles | `/api/auth`, `/api/users` |
| F-02 | Video meetings | `/api/meetings`, Socket `webrtc:*` |
| F-03 | AI intelligence | `POST /api/meetings/:id/ai/generate` |
| F-04 | Chat & notes | `/api/meetings/:id/messages`, Socket `chat:*` |
| F-05 | Post-meeting dashboard | `GET /api/meetings/dashboard` |
| F-06 | Teams & tasks | `/api/teams`, `/api/tasks` |
| F-07 | Analytics | `/api/analytics` |

## Auth (JWT + refresh)

```http
POST /api/auth/register  { "name", "email", "password" }
POST /api/auth/login     { "email", "password" }
POST /api/auth/refresh   { "refreshToken" }
GET  /api/auth/me        Authorization: Bearer <accessToken>
```

Roles: `admin`, `member` (global) + team-level `admin` / `member`.

## Socket.io

Connect with auth token:

```js
import { io } from "socket.io-client";
const socket = io("http://localhost:5000", {
  auth: { token: accessToken },
});
```

| Event | Purpose |
|-------|---------|
| `meeting:join` | Join room by `roomId` |
| `webrtc:offer` / `answer` / `ice-candidate` | WebRTC signaling |
| `chat:message` | Real-time chat |
| `notes:sync` | Shared meeting notes |
| `transcript:chunk` | Live transcription buffer |
| `notification:new` | User notifications |

## Environment

See `.env.example` for all variables. Redis and Cloudinary are optional in development.

## Security

- Helmet, CORS, rate limiting on auth routes
- bcrypt (12 rounds) for passwords
- Refresh tokens stored hashed in DB
- HttpOnly cookies for tokens (optional; Bearer also supported)
