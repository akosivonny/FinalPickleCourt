# Pickleball Club Management System

The project includes a React/Vite frontend and a Laravel API backend. Local Vite
development uses the Laravel API for authentication, accounts, courts, and bookings.
The Vercel production build uses browser storage instead, so it does not require
the Laravel API or MySQL.

Vercel browser data is not shared across browsers or devices and can be removed by
clearing the browser's site data. On Vercel, admin sign-in is checked by a serverless
function using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables; add
them in the Vercel project settings, not as `VITE_` variables. New registrations
are customers. Use a strong, unique admin password for a public deployment. Vercel
builds the frontend from `frontend` and falls back to the app entry point for
client-side routes, so direct navigation and refresh work.

## Run locally

1. Start MySQL in XAMPP and configure the Laravel root `.env` to connect to it.
   The frontend's default API URL is `http://127.0.0.1:8000/api` (see
   `frontend/.env.example`).

2. From the repository root, create/update the database tables and seed the local
   administrator:

   ```cmd
   php artisan migrate
   php artisan db:seed --class=AdminUserSeeder
   ```

   On a fresh database, the seed creates `admin@pickleball.local` with password
   `admin123`; change it before exposing the local API to a network. Do not use
   `migrate:fresh` if you need to preserve data.

3. Start the Laravel API:

   ```cmd
   php artisan serve --host 127.0.0.1 --port 8000
   ```

4. In a second terminal, start the frontend:

   ```cmd
   cd frontend
   npm install
   npm run dev
   ```

5. Open the Vite local URL printed in the terminal. If Laravel is served by
   XAMPP Apache instead, set `VITE_API_BASE_URL` in `frontend/.env.local` to the
   local `/api` URL for the Laravel `public` directory.

Laravel reads its database connection from the root `.env` file. Do not commit
that file. Vercel serverless functions use Vercel project environment variables;
the local `.env` file is not deployed.
