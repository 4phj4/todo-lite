# Todo Lite

Todo Lite is a React + Vite frontend with a Node + Express backend.
The backend calls DeepSeek for AI planning, so the API key must stay on the server.

## Local Setup

```bash
npm install
copy .env.example .env
```

Fill `DEEPSEEK_API_KEY` in `.env`.

Run the backend:

```bash
npm run server
```

Run the frontend in another terminal:

```bash
npm run dev
```

Default URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`
- Health check: `http://localhost:3001/api/health`

## Deploy

Recommended setup:

- Frontend: Vercel
- Backend: Render

Backend environment variables:

```bash
CLIENT_ORIGIN=https://your-vercel-domain.vercel.app
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-chat
DEEPSEEK_TIMEOUT_MS=30000
```

Render commands:

```bash
npm install
npm start
```

Frontend environment variables:

```bash
VITE_API_BASE_URL=https://your-render-backend.onrender.com
```

Vercel commands:

```bash
npm run build
```

Output directory:

```bash
dist
```
