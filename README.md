# TaskFlow – Smart Task Management System

Full-stack task management: Laravel 10 REST API + Next.js 14 (App Router) + MUI.

## Structure

- **backend/** – Laravel 10 API (Sanctum, MySQL)
- **frontend/** – Next.js 14 + MUI v5 + Axios

## Backend setup

1. **Requirements:** PHP 8.1+, Composer, MySQL
2. **Install and configure:**

   ```bash
   cd backend
   cp .env.example .env
   php artisan key:generate
   ```

3. **Database:** In `.env` set `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` for MySQL. Create the database, then:

   ```bash
   php artisan migrate
   ```

4. **Run API:**

   ```bash
   php artisan serve
   ```

   API base URL: `http://localhost:8000`. Optional: set `FRONTEND_URL=http://localhost:3000` in `.env` for CORS.

## Frontend setup

1. **Install and run:**

   ```bash
   cd frontend
   cp .env.local.example .env.local
   npm install
   npm run dev
   ```

2. **Env:** In `.env.local`, set `NEXT_PUBLIC_API_URL=http://localhost:8000` (or your API URL).

3. Open **http://localhost:3000** – register, login, then use Dashboard, Tasks, and Categories.

## API endpoints

- **Auth:** `POST /api/register`, `POST /api/login`, `POST /api/logout` (Bearer token)
- **Dashboard:** `GET /api/dashboard/stats` → `{ total, completed, pending }`
- **Categories:** `GET/POST /api/categories`, `PUT/DELETE /api/categories/{id}`
- **Tasks:** `GET/POST /api/tasks`, `PUT/DELETE /api/tasks/{id}`, `PATCH /api/tasks/{id}/status` (body: `{ status }`)

All routes except register/login require `Authorization: Bearer <token>`.
