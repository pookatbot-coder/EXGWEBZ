const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = process.env.DATABASE_PATH || path.join(DB_DIR, 'egoistix.sqlite');
const WASM_PATH = path.join(process.cwd(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');

async function main() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const SQL = await initSqlJs({
    locateFile: (file) => (file.endsWith('.wasm') ? WASM_PATH : file),
  });

  let db;
  if (fs.existsSync(DB_FILE)) {
    const buffer = fs.readFileSync(DB_FILE);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      codename TEXT NOT NULL,
      key TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      monthlySalary REAL NOT NULL DEFAULT 0,
      totalSalaryBalance REAL NOT NULL DEFAULT 0,
      lastClaimDate TEXT NULL,
      kills INTEGER NOT NULL DEFAULT 0,
      assists INTEGER NOT NULL DEFAULT 0,
      wins INTEGER NOT NULL DEFAULT 0,
      age INTEGER NOT NULL DEFAULT 0,
      bloodGroup TEXT DEFAULT '',
      contact TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      UNIQUE(key, codename)
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS salary_claims (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      amount REAL NOT NULL,
      monthsIncluded INTEGER NOT NULL,
      paymentMethod TEXT NOT NULL,
      paymentAddress TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id)
    )`);
  }

  const admin = db.exec("SELECT id FROM users WHERE key = '6967' AND codename = '69'");
  if (!admin.length || !admin[0].values.length) {
    db.run(
      `INSERT INTO users (name, codename, key, role, monthlySalary, totalSalaryBalance, lastClaimDate, kills, assists, wins, age, bloodGroup, contact)
       VALUES (?, ?, ?, ?, 0, 0, NULL, 0, 0, 0, 0, '', '')`,
      ['Admin', '69', '6967', 'admin']
    );
    console.log('Admin user created. Login: KEY=6967, CODENAME=69');
  } else {
    console.log('Admin user already exists. Login: KEY=6967, CODENAME=69');
  }

  const data = db.export();
  fs.writeFileSync(DB_FILE, Buffer.from(data));
  db.close();
  console.log('Database file:', DB_FILE);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
