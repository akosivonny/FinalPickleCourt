# Pickleball Club Management System

The project has a React/Vite frontend, a Laravel API backend, and a MySQL database.
Courts, bookings, and customer accounts are stored in MySQL. Browser storage is
used only for sign-in sessions and local notifications.

## Run locally

1. Start MySQL in XAMPP and make sure the `pickleball_management_system` database
   exists.
2. In one terminal, start Laravel from the project root:

   ```cmd
   php artisan serve
   ```

3. In a second terminal, start the frontend:

   ```cmd
   cd frontend
   npm install
   npm run dev
   ```

4. Open the Vite local URL printed in the second terminal.

Laravel reads its database connection from the local `.env` file. Do not commit
that file. For an empty/new database, run `php artisan migrate`; do not use
`migrate:fresh` if you need to preserve data.
