# Pickleball Club Management System

The project includes a React/Vite frontend and a Laravel API backend. The frontend
currently runs in browser-local mode: accounts, courts, bookings, and notifications
are saved in the current browser's local storage, so the frontend does not require
the Laravel API or MySQL to work on Vercel.

Local browser data is not shared across browsers or devices and can be removed by
clearing the browser's site data. It is not suitable for secure authentication or
shared production records. Each browser gets a default admin account with the
email `admin@pickleball.com`. In local development, set its password from the
registration page on first use. On Vercel, admin sign-in is checked by a serverless
function using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables; add
them in the Vercel project settings, not as `VITE_` variables. New registrations
are customers. Use a strong, unique admin password rather than `admin123` for a
public deployment. Vercel builds the frontend from `frontend` and falls back to
the app entry point for client-side routes, so direct navigation and refresh work.
Browser data is still not shared across browsers or devices.

## Run locally

1. In a terminal, start the frontend:

   ```cmd
   cd frontend
   npm install
   npm run dev
   ```

2. Open the Vite local URL printed in the terminal.

The Laravel API can still be run separately for backend development:

```cmd
php artisan serve
```

Laravel reads its database connection from the local `.env` file. Do not commit
that file. For an empty/new database, run `php artisan migrate`; do not use
`migrate:fresh` if you need to preserve data. The current frontend does not call
these API endpoints. Vercel serverless functions use Vercel project environment
variables; the local `.env` file is not deployed.
