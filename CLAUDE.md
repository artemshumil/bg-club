# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BG Club is a monorepo application for managing a club or community space. It consists of a React frontend and Express.js backend with SQLite database.

## Commands

### Backend Development

```bash
cd backend

# Setup: Create .env file with:
# PORT=4000
# JWT_SECRET=supersecret_change_me
# DATABASE_PATH=./data/app.db

npm run dev    # Start development server with nodemon
npm start      # Start production server
```

### Frontend Development

```bash
cd frontend

# Setup: Create .env file with:
# VITE_API_URL=http://localhost:4000/api

npm run dev      # Start dev server (http://localhost:5173)
npm run build    # Build for production
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

### Docker Deployment

```bash
docker compose build
JWT_SECRET=supersecret docker compose up -d
# Frontend: http://localhost:8080
# Backend API: http://localhost:4000/api/health
```

## Architecture

### Monorepo Structure

```
bg-club/
├── backend/          # Express.js API with SQLite
│   ├── src/
│   │   ├── config/   # Database and middleware config
│   │   ├── routes/   # API route handlers
│   │   └── server.js # Entry point
│   └── data/         # SQLite database (generated at runtime)
└── frontend/         # React SPA with Vite
    └── src/
        ├── api/      # API client and axios config
        ├── contexts/ # AuthContext for global auth state
        ├── hooks/    # Custom React hooks
        ├── pages/    # Page components
        └── utils/    # Utility functions
```

### Backend Architecture

- **Express.js 5** with ES modules (`"type": "module"` in package.json)
- **Database**: SQLite with `better-sqlite3` (synchronous API)
- **Authentication**: JWT tokens stored in localStorage, validated via middleware
- **Validation**: `zod` schemas for request validation on all endpoints
- **Middleware Pattern**: Authentication checks, error handling, and request logging

Key middleware in `backend/src/middleware/auth.js` validates JWT tokens and attaches `user` to `req`.

### Frontend Architecture

- **React 19** with Vite build tool
- **Routing**: React Router DOM with protected routes using `RequireAuth` component
- **State Management**:
  - `AuthContext` (contexts/AuthContext.jsx) - global authentication state
  - React Query (`@tanstack/react-query`) - server state management and caching
- **API Client**: Axios instance with interceptors for automatic JWT injection (`frontend/src/api/client.js`)
- **UI**: Material-UI (MUI) v7 with Emotion styling

### Data Flow

1. Frontend makes API calls through `frontend/src/api/` module
2. Axios interceptor injects JWT from localStorage into `Authorization` header
3. Backend validates JWT via middleware, attaches `user` to `req`
4. Backend uses zod schemas to validate request body
5. SQLite operations performed synchronously with `better-sqlite3`
6. Response returned to frontend, cached by React Query

### Database Schema

The SQLite database has these main tables:
- `users` - user accounts (passwords hashed with bcrypt)
- `announcements` - club announcements
- `events` - events with max attendee limits
- `event_registrations` - user event registrations
- `polls`, `poll_options`, `poll_votes` - polling system
- `tables` - physical tables in the club
- `reservations` - table reservations with time slots
- `presence` - user check-in/check-out tracking

Database is initialized automatically on first run via `backend/src/config/database.js`.

### Key Features

- **Authentication**: JWT-based with register/login/me endpoints
- **Events**: Create events, manage registrations, capacity enforcement
- **Polls**: Create polls with options, vote tracking, result viewing
- **Table Reservations**: Reserve tables with time slot validation
- **Presence Tracking**: Check-in/check-out system
- **Announcements**: CRUD operations for club news

### Environment Variables

**Backend (.env)**:
- `PORT` - server port (default: 4000)
- `JWT_SECRET` - secret for signing JWT tokens
- `DATABASE_PATH` - path to SQLite database file

**Frontend (.env)**:
- `VITE_API_URL` - backend API URL (e.g., http://localhost:4000/api)

### Development Notes

- Backend uses ES6 imports throughout (ensure `"type": "module"` in package.json)
- Frontend uses functional components with hooks exclusively
- All API responses follow consistent error format with status codes
- React Query is configured with `QueryClient` in App.jsx for automatic caching and refetching
