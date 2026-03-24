# Job Portal

A full-stack job portal built with React, Express, and Supabase. The application supports two user roles, `job_seeker` and `recruiter`, and includes job discovery, job posting, saved jobs, applications, dashboards, resume parsing, resume generation, and real-time messaging between job seekers.

## Highlights

- Role-based authentication with Supabase Auth and JWT-protected backend routes
- Recruiter workflow for posting jobs and reviewing recruiter-specific dashboard data
- Job seeker workflow for browsing, filtering, saving, and applying to jobs
- Personalized recommendations from saved jobs, applications, and uploaded resume skills
- Resume upload with skill extraction and PDF resume generation
- Real-time job seeker messaging with unread counts, typing state, and online presence
- Password reset flow with frontend redirect support

## Tech Stack

- Frontend: React 19, React Router 7, Vite, Axios
- Backend: Node.js, Express, Zod, Multer
- Database/Auth/Storage/Realtime: Supabase Postgres, Auth, Storage, Realtime
- Resume tooling: `pdf-parse`, `mammoth`, `pdfkit`

## Repository Layout

```text
JobPortal/
  frontend/                 React + Vite client
  backend/                  Express API
  supabase/                 SQL schema, migrations, seed data
  README.md
```

More detailed structure:

```text
frontend/src/
  components/
  context/
  hooks/
  pages/
  router/
  services/

backend/src/
  config/
  controllers/
  middleware/
  models/
  routes/
  utils/
  validators/

supabase/
  schema.sql
  seed.sql
  migrations/
```

## Core Features

### Recruiter

- Register and log in
- Post jobs with title, company, salary range, work mode, category, tags, and featured status
- View recruiter dashboard data and recruiter-owned job listings

### Job Seeker

- Browse public job listings
- Filter by title, location, company, employment type, experience level, work mode, category, and salary
- Save jobs and apply with a cover letter
- View job seeker dashboard with saved jobs and submitted applications
- Upload a resume for skill extraction and resume-based recommendations
- Generate a resume PDF from structured profile data
- Chat with other job seekers in real time

### Shared / Platform

- Featured jobs and homepage metadata endpoints
- Centralized validation and API error handling
- Supabase-backed auth, storage, and realtime updates

## Quick Start

### Prerequisites

- Node.js 18+ recommended
- npm
- A Supabase project

### 1. Set up Supabase

1. Create a new Supabase project.
2. Open the SQL editor and run [`supabase/schema.sql`](supabase/schema.sql).
3. In Supabase Auth settings:
   - Set the site URL to `http://localhost:5173` for local development.
   - Add `http://localhost:5173/reset-password` as an additional redirect URL.
   - If you want signup to return an immediate access token locally, disable email confirmation. If email confirmation stays enabled, new users must verify their email before login works normally.
4. The schema already adds `public.messages` to the `supabase_realtime` publication, so no extra realtime table setup is usually needed.
5. Storage buckets for uploaded resumes and generated resumes are created automatically by the backend on first use when the service role key is configured.

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
npm install
```

Backend environment variables:

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port. Defaults to `5000`. |
| `NODE_ENV` | No | Environment name. Defaults to `development`. |
| `CORS_ORIGIN` | No | Allowed frontend origin. Defaults to `http://localhost:5173`. |
| `FRONTEND_URL` | No | Used for password reset redirects. Falls back to `CORS_ORIGIN`. |
| `SUPABASE_URL` | Yes | Supabase project URL. |
| `SUPABASE_ANON_KEY` | Yes | Supabase anon/public key. |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key used by the backend. |
| `SUPABASE_RESUME_BUCKET` | No | Resume upload bucket. Defaults to `resumes`. |
| `SUPABASE_GENERATED_RESUME_BUCKET` | No | Generated resume bucket. Defaults to `generated-resumes`. |

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:5000` by default, with a health check at `GET /health`.

### 3. Configure the frontend

```bash
cd frontend
cp .env.example .env
npm install
```

Frontend environment variables:

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Yes | Backend API base URL, usually `http://localhost:5000/api`. |
| `VITE_SUPABASE_URL` | Yes | Supabase project URL used for realtime messaging. |
| `VITE_SUPABASE_ANON_KEY` | Yes | Supabase anon/public key used for realtime messaging. |

Start the frontend:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173` by default.

### 4. Optional demo data

[`supabase/seed.sql`](supabase/seed.sql) inserts sample jobs for the first recruiter in `public.users`.

Recommended flow:

1. Start the app.
2. Register at least one recruiter account.
3. Run [`supabase/seed.sql`](supabase/seed.sql) in the Supabase SQL editor.

If the seed script inserts zero rows, it usually means no recruiter profile exists yet.

## Running the Project

This repository does not use a root workspace script, so run the frontend and backend separately in two terminals.

Backend:

```bash
cd backend
npm run dev
```

Frontend:

```bash
cd frontend
npm run dev
```

## Available Scripts

### Backend

- `npm run dev` - Start the API with `nodemon`
- `npm start` - Start the API with Node.js

### Frontend

- `npm run dev` - Start the Vite dev server
- `npm run build` - Create a production build
- `npm run preview` - Preview the production build locally

## API Overview

Example requests are available in [`backend/examples/requests.http`](backend/examples/requests.http).

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

### Jobs

- `GET /api/jobs`
- `GET /api/jobs/featured`
- `GET /api/jobs/meta/home`
- `GET /api/jobs/:jobId`
- `POST /api/jobs` (`recruiter`)
- `POST /api/jobs/:jobId/apply` (`job_seeker`)
- `POST /api/jobs/:jobId/save` (`job_seeker`)
- `DELETE /api/jobs/:jobId/save` (`job_seeker`)
- `GET /api/jobs/recommended` (`job_seeker`)
- `GET /api/jobs/saved` (`job_seeker`)

### Dashboard / Recruiter

- `GET /api/dashboard`
- `GET /api/recruiter/jobs` (`recruiter`)

### Resume Features

- `POST /api/upload-resume` (`job_seeker`)
- `GET /api/recommended-jobs`
- `GET /api/recommended-jobs/:userId`
- `POST /api/generate-resume` (`job_seeker`)

### Messaging

- `GET /api/conversations` (`job_seeker`)
- `GET /api/conversations/search?query=...` (`job_seeker`)
- `POST /api/conversations` (`job_seeker`)
- `GET /api/messages/:conversationId` (`job_seeker`)
- `POST /api/messages` (`job_seeker`)
- `PATCH /api/messages/:conversationId/read` (`job_seeker`)

## Important Implementation Notes

- Real-time chat is currently restricted to `job_seeker` users only.
- Resume upload is handled by the backend and supports PDF/DOCX parsing for skill extraction.
- Generated resumes are stored in Supabase Storage as PDF files.
- Password reset emails redirect to `${FRONTEND_URL}/reset-password`.
- The SQL files in [`supabase/migrations`](supabase/migrations) mirror feature-specific schema additions, while [`supabase/schema.sql`](supabase/schema.sql) contains the full setup.

## Manual Verification Checklist

1. Register one recruiter and one job seeker.
2. Log in as the recruiter and create a job.
3. Log in as the job seeker and verify browsing, filtering, saving, and applying.
4. Upload a resume and check recommended jobs.
5. Generate a resume PDF and confirm it is stored successfully.
6. Open the dashboard for both roles and verify role-specific data.
7. Create a conversation between two job seekers and verify real-time message updates.
8. Trigger forgot-password and confirm the reset flow lands on `/reset-password`.

## Troubleshooting

- Signup succeeds but no token is returned:
  Email confirmation is probably enabled in Supabase. Verify the email first or disable confirmation for local development.
- Reset password redirects to the wrong place:
  Check `FRONTEND_URL` in the backend and confirm `http://localhost:5173/reset-password` is allowed in Supabase Auth URL settings.
- Real-time chat does not update:
  Confirm `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set and that the schema was applied successfully.
- Resume upload or generation fails with storage errors:
  Verify `SUPABASE_SERVICE_ROLE_KEY` is valid and the backend can create or access the configured storage buckets.
