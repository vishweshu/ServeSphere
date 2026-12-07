# ServeSphere — Volunteer & Community Service Management Portal

ServeSphere is a full-stack web platform for mobilizing volunteers, managing community-exclusive and public service drives, tracking live shift attendance, and issuing QR-verifiable completion certificates.

## Key Features

- **Role-Based Authentication & 1-Click Demo Login**: Separate Volunteer and Admin workflows backed by JWT authentication and `bcrypt` password hashing, plus instant 1-click demo login buttons.
- **Volunteer Communities & Access Keys**: Create open or private communities with join codes (`ECO2026`, `RED2026`, etc.) to restrict exclusive events and rosters to verified members.
- **Activity & Registration Management**: Publish public or community-exclusive drives, track seat capacity, and manage volunteer approvals.
- **Live Shift Attendance & Hour Tracking**: Passcode and 1-click check-in with a real-time stopwatch, automatic elapsed-hour calculation on check-out, admin live attendance desk, and bulk check-out.
- **AI Activity Recommendations**: Uses Google Gemini (`@google/generative-ai`) to match volunteers with relevant opportunities based on skills and interests.
- **Digital Certificates & Public QR Verification**: Volunteers can request completion certificates after finishing shifts; admins approve and issue certificates with unique IDs and public `/verify/:certificateId` QR verification.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, React Router, TanStack React Query, Zustand, Axios, React Hook Form, Zod, Lucide Icons, Recharts, `qrcode.react`
- **Backend**: Node.js, Express 5, TypeScript, Supabase (`@supabase/supabase-js` + PostgreSQL), JWT, bcrypt, Multer, `@google/generative-ai`

## Project Structure

- `frontend/` — React + Vite client application (runs on `http://localhost:5173`)
- `backend/` — Express + Supabase REST API (runs on `http://localhost:5000`)
- `generate_team_deck.py` — Python (`python-pptx`) script to generate the project briefing presentation

## Team (4-Member Group Project)

Built collaboratively as a 4-member academic mini-project:

| Role | Responsibility | Member |
| --- | --- | --- |
| **Member 1** | UI & Frontend Development | _Add Name / GitHub_ |
| **Member 2** | Backend API, Database & QA | _Add Name / GitHub_ |
| **Member 3** | Documentation, SRS & Testing | _Add Name / GitHub_ |
| **Member 4** | Presentation, Demo & Viva | _Add Name / GitHub_ |

## Getting Started

### 1. Backend Setup
1. Copy `backend/.env.example` to `backend/.env` and set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `JWT_SECRET`.
2. Create the tables in your Supabase SQL Editor, then seed and start the server:
```bash
cd backend
npm install
npx ts-node src/seed.ts
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser and use the **1-Click Volunteer** or **1-Click Admin** buttons on `/login` or `/admin/login` to explore the seeded demo data.

## Deployment

- **Backend (Render)**: Deploy `backend/` using [render.yaml](render.yaml) (`npm install && npm run build` → `npm start`). Set `NODE_ENV=production`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, a 32+ char `JWT_SECRET`, `FRONTEND_URL` (your deployed frontend origin), and `GEMINI_API_KEY`.
- **Frontend (Vercel / Netlify)**: Deploy `frontend/` (`npm run build`, output `dist/`) with `VITE_API_URL` pointing to `https://<your-backend-url>/api`. [frontend/vercel.json](frontend/vercel.json) handles SPA route rewrites.
- **Database Security (Supabase)**: Keep Row-Level Security (RLS) enabled on all tables in Supabase so only the backend service key can mutate records, and never expose `SUPABASE_SERVICE_ROLE_KEY` or `JWT_SECRET` in frontend code or Git.
