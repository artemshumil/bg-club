## BG Club app

Monorepo: `backend/` (Express + SQLite) and `frontend/` (React + Vite + MUI + React Query).

### Local development

1) Backend

Create `backend/.env`:

```
PORT=4000
JWT_SECRET=supersecret_change_me
DATABASE_PATH=./data/app.db
```

Start backend:

```
cd backend && npm run dev
```

2) Frontend

Create `frontend/.env`:

```
VITE_API_URL=http://localhost:4000/api
```

Start frontend:

```
cd frontend && npm run dev
```

Open http://localhost:5173

### Deployment

Docker Compose (prod-like):

```
docker compose build
JWT_SECRET=supersecret docker compose up -d
# Frontend: http://localhost:8080  (проксирует /api на backend)
# Backend direct: http://localhost:4000/api/health
```

Manual:
- Containerize backend (Node) и смонтировать volume для `./data` (SQLite).
- Фронтенд деплоить как статику; переменная `VITE_API_URL` должна указывать на ваш backend `/api`.

