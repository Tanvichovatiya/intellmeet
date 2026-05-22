# Enable all Intellmeet backend features

After filling `server/.env`, run `npm run dev` and open:

**http://localhost:5000/api/health**

You should see `"status": "ok"` when the server is running.

---

## 1. MongoDB (already required)

1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. **Network Access** → Add IP Address → your IP (or `0.0.0.0/0` for dev only)
3. **Database Access** → ensure user/password exist
4. **Connect** → Drivers → copy URI into `MONGODB_URI`

---

## 2. JWT (already in .env)

Generate strong secrets for production:

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }) -as [byte[]])
```

Run twice → use for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.

---

## 3. Redis (caching)

**Option A — Local (Windows)**

1. Install [Memurai](https://www.memurai.com/) or Redis via WSL
2. Keep `REDIS_URL=redis://127.0.0.1:6379`

**Option B — Cloud (easiest, no install)**

1. [Redis Cloud](https://redis.io/try-free/) → create free database
2. Copy the **public** connection URL
3. Set `REDIS_URL=redis://default:PASSWORD@HOST:PORT`

If Redis is down, the API still runs; caching is skipped.

---

## 4. Cloudinary (avatar upload)

1. Sign up at [cloudinary.com](https://cloudinary.com)
2. **Dashboard** → copy:
   - Cloud name → `CLOUDINARY_CLOUD_NAME`
   - API Key → `CLOUDINARY_API_KEY`
   - API Secret → `CLOUDINARY_API_SECRET`
3. Test: `POST /api/users/avatar` with `multipart/form-data` field `avatar`

---

## 5. Google OAuth (social login)

1. [Google Cloud Console](https://console.cloud.google.com)
2. Create project → **APIs & Services** → **OAuth consent screen** (External, add test users)
3. **Credentials** → **Create credentials** → **OAuth client ID** → Web application
4. **Authorized JavaScript origins:** `http://localhost:5173`
5. **Authorized redirect URIs:** `http://localhost:5000/api/auth/google/callback`
6. Copy Client ID and Secret into `.env`
7. Test: open `http://localhost:5000/api/auth/google` in browser

---

## 6. OpenAI (AI summaries — F-03)

1. [platform.openai.com](https://platform.openai.com) → API keys → Create key
2. Set `OPENAI_API_KEY=sk-...`
3. Add billing/credits on OpenAI account
4. Test: `POST /api/meetings/:id/ai/generate` with body `{ "transcript": "We agreed to ship by Friday. John owns the API." }`

---

## 7. Verify everything

```powershell
cd server
npm run dev
```

```http
GET http://localhost:5000/api/health
```

Expected response:

```json
{
  "success": true,
  "status": "ok",
  "service": "intellmeet-api",
  "env": "development",
  "timestamp": "..."
}
```

---

## Feature → env vars

| Feature | Variables |
|---------|-----------|
| Database | `MONGODB_URI` |
| Auth (JWT) | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` |
| Cache | `REDIS_ENABLED=true`, `REDIS_URL` |
| Avatars | `CLOUDINARY_*` (3 vars) |
| Google login | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` |
| AI summaries | `OPENAI_API_KEY`, `OPENAI_MODEL` |
| CORS (frontend) | `CLIENT_URL` |
