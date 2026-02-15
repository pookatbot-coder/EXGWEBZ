# Egoistix United – Esports Team Website

Secure esports team site with monthly salary, claim history, and admin panel. **All data is stored in a single file** on your server (no MongoDB, no MySQL).

## Tech stack

- **Frontend**: Next.js 14 (App Router)
- **Backend**: Next.js API Routes
- **Database**: **SQLite** – one file: `data/egoistix.sqlite` (stored in your project)
- **Auth**: JWT in HTTP-only cookies

## Setup

### 1. Install and create the database file

```bash
npm install
node scripts/init-admin.js
```

This creates the `data/` folder and `data/egoistix.sqlite`. The admin user is created automatically (KEY=6967, CODENAME=69).

### 2. (Optional) Environment

Copy `.env.example` to `.env.local` if you want to change the database path or secrets. Default:

- Database file: `data/egoistix.sqlite` (override with `DATABASE_PATH`)

### 3. Run the app

```bash
npm run dev
```

Open http://localhost:3000. Admin: **KEY** `6967`, **CODENAME** `69`.

## Hosting (file-based)

- The database is **one file**: `data/egoistix.sqlite`.
- Upload your project to any host that can run Node.js and write to the filesystem.
- Ensure the `data/` directory is writable and **back up `data/egoistix.sqlite`** regularly (it contains all users and claims).
- Optional: set `DATABASE_PATH` in the host’s env to put the file somewhere else (e.g. persistent volume).

## Commands

| Command | Description |
|--------|-------------|
| `node scripts/init-admin.js` | Create DB file + tables + admin user |
| `node scripts/check-db.js`   | Check that the DB file and admin exist |
| `npm run dev`                | Start dev server |
| `npm run build` / `npm start`| Production build and run |

## Database (file)

- Path: `data/egoistix.sqlite` (or `DATABASE_PATH`).
- Tables: `users`, `salary_claims`.
- Backup: copy the `.sqlite` file. Restore by replacing it and restarting the app.

## Security

- JWT auth, HTTP-only cookies, protected API routes, role-based access (admin/user).
