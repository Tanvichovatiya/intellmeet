# Intellmeet Client

React + Vite + Tailwind CSS + Axios frontend.

## Run

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173**

Backend must run on **http://localhost:5000** (`cd server && npm run dev`).

## Build

```bash
npm run build
npm run preview
```

## Env

Copy `.env.example` to `.env`:

```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Pages

| Route | Description |
|-------|-------------|
| `/login` | Sign in |
| `/register` | Sign up |
| `/dashboard` | Stats & recent meetings |
| `/meetings` | Create / list meetings |
| `/meetings/room/:roomId` | WebRTC video + chat |
| `/teams` | Teams & invites |
| `/profile` | Profile & avatar |
