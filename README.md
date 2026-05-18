# Intellmeet

AI-powered real-time meeting platform (MERN).

## Backend (`server/`)

Production Express API with MongoDB, Redis cache, Socket.io, WebRTC signaling, JWT auth, Cloudinary, and OpenAI meeting intelligence.

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Full API documentation: [server/README.md](server/README.md)

## Requirements coverage

| ID | Capability | Backend status |
|----|------------|----------------|
| F-01 | Auth, profiles, teams, invites | REST + OAuth2 ready |
| F-02 | Video meetings (50+ participants) | CRUD + Socket.io WebRTC signaling |
| F-03 | AI transcription & summaries | OpenAI service + transcript buffer |
| F-04 | Chat, shared notes, tasks | REST + real-time Socket events |
| F-05 | Post-meeting dashboard | `/api/meetings/dashboard` |
| F-06 | Teams, projects, Kanban tasks | `/api/teams`, `/api/tasks` |
| F-07 | Analytics | `/api/analytics` |

## Frontend (`client/`)

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 — React + Vite + Tailwind + Axios.
