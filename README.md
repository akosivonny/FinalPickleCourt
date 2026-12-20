# Pickleball Club Management System

The project includes a React/Vite frontend and a Laravel API backend. Both local
development and the Vercel frontend use Laravel for authentication, users, courts,
and bookings. Vercel hosts the static frontend only; deploy Laravel separately to a
PHP host that can reach the hosted MySQL database.

The Vercel build requires `VITE_API_BASE_URL`, set to the HTTPS Laravel API URL
including `/api` (for example, `https://api.example.com/api`). This URL is public;
never put database credentials, admin passwords, or other secrets in `VITE_` variables.
User identity is loaded from Laravel after startup; the browser stores only the
revocable Sanctum access token to support the existing “Remember me” option.
Notifications are currently in-memory only and do not persist across reloads.
Vercel builds the frontend from `frontend` and falls back to the app entry point for
client-side routes, so direct navigation and refresh work.

## Run locally

1. Start MySQL in XAMPP and configure the Laravel root `.env` to connect to it.
   The frontend's default API URL is `http://127.0.0.1:8000/api` (see
   `frontend/.env.example`).

2. Check migration status before changing a database:

   ```cmd
   php artisan migrate:status
   ```

   Do not run `migrate:fresh`. Review any pending migration before running it:
   `2026_12_10_220600_replace_farm_tables_with_pickleball_schema.php` drops legacy
   tables and can delete their records. It must not be run against a database whose
   legacy records need to be retained. No migration is required just to use the API
   if the current Pickleball schema is already present.

3. If an administrator account needs to be created, set `ADMIN_EMAIL` and a unique,
   strong `ADMIN_PASSWORD` of at least 12 characters in the Laravel backend
   environment, then run `php artisan db:seed --class=AdminUserSeeder`. The seeder
   only creates the account if that email is not already present; it does not reset
   an existing account's password.

4. Start the Laravel API:

   ```cmd
   php artisan serve --host 127.0.0.1 --port 8000
   ```

5. In a second terminal, start the frontend:

   ```cmd
   cd frontend
   npm install
   npm run dev
   ```

6. Open the Vite local URL printed in the terminal. If Laravel is served by
   XAMPP Apache instead, set `VITE_API_BASE_URL` in `frontend/.env.local` to the
   local `/api` URL for the Laravel `public` directory.

For production, configure these variables on the Laravel host:

- `DB_CONNECTION=mysql` and the provider's `DB_HOST`, `DB_PORT`, `DB_DATABASE`,
  `DB_USERNAME`, and `DB_PASSWORD`.
- `MYSQL_ATTR_SSL_CA` as the path to the provider's CA certificate file on the
  Laravel host. MySQL TLS peer verification is enabled; production MySQL/MariaDB
  startup fails if the CA path is missing or not deployed.
- `CORS_ALLOWED_ORIGINS` as a comma-separated list of exact frontend origins,
  such as the Vercel production domain and any custom domain (no trailing paths).
- `SANCTUM_TOKEN_EXPIRATION` as the token lifetime in minutes (defaults to 10,080,
  or seven days).
- `APP_ENV=production`, `APP_DEBUG=false`, and a secure `APP_KEY`.

Configure `VITE_API_BASE_URL` in the Vercel project for the production deployment.
It must use HTTPS. `ADMIN_EMAIL` and `ADMIN_PASSWORD` are not used by Vercel login;
they are only needed on the Laravel host when creating the initial admin account
with the seeder. New sign-ups are customers, and account status/role changes are
enforced by the Laravel API.

Laravel reads secrets from its backend environment (or local root `.env`). Do not
commit `.env` or expose backend secrets through frontend `VITE_` variables.
