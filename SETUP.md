# Setup – Database in a File (SQLite)

All data is stored in **one file** in your project. No MySQL, no MongoDB.

## 1. Create the database file

```bash
npm install
node scripts/init-admin.js
```

This creates:

- `data/egoistix.sqlite` – the database file  
- Tables: `users`, `salary_claims`  
- Admin user: KEY=6967, CODENAME=69  

## 2. Check it

```bash
node scripts/check-db.js
```

## 3. Run the app

```bash
npm run dev
```

## Custom database path

In `.env.local` (or your host’s env):

```env
DATABASE_PATH=/absolute/path/to/your/egoistix.sqlite
```

Default is `data/egoistix.sqlite` inside the project.

## Backup

Copy the file `data/egoistix.sqlite` (or your `DATABASE_PATH`) to back up. Restore by putting the file back and restarting the app.
