import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = process.env.DATABASE_PATH || path.join(DB_DIR, 'egoistix.sqlite');

export interface DbWrapper {
  get<T = Record<string, unknown>>(sql: string, ...params: (string | number)[]): T | undefined;
  all<T = Record<string, unknown>>(sql: string, ...params: (string | number)[]): T[];
  run(sql: string, ...params: (string | number)[]): { lastInsertRowid: number };
  save(): void;
}

function ensureDir() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

function createSchema(db: SqlJsDatabase) {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    codename TEXT NOT NULL,
    key TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('admin','user')),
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
    paymentMethod TEXT NOT NULL CHECK(paymentMethod IN ('BKASH','NAGAD','USDT','LTC')),
    paymentAddress TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (userId) REFERENCES users(id)
  )`);
  const admin = db.exec("SELECT id FROM users WHERE key = '6967' AND codename = '69'");
  if (!admin.length || !admin[0].values.length) {
    db.run(
      `INSERT INTO users (name, codename, key, role, monthlySalary, totalSalaryBalance, lastClaimDate, kills, assists, wins, age, bloodGroup, contact)
       VALUES (?, ?, ?, ?, 0, 0, NULL, 0, 0, 0, 0, '', '')`,
      ['Admin', '69', '6967', 'admin']
    );
  }
}

function createWrapper(db: SqlJsDatabase, save: () => void): DbWrapper {
  return {
    get<T = Record<string, unknown>>(sql: string, ...params: (string | number)[]): T | undefined {
      const stmt = db.prepare(sql);
      stmt.bind(params);
      let result: T | undefined;
      if (stmt.step()) {
        const row = stmt.getAsObject();
        result = row as T;
      }
      stmt.free();
      return result;
    },
    all<T = Record<string, unknown>>(sql: string, ...params: (string | number)[]): T[] {
      const stmt = db.prepare(sql);
      stmt.bind(params);
      const results: T[] = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject() as T);
      }
      stmt.free();
      return results;
    },
    run(sql: string, ...params: (string | number)[]): { lastInsertRowid: number } {
      db.run(sql, params);
      const r = db.exec('SELECT last_insert_rowid() as id');
      const lastInsertRowid = r.length && r[0].values.length ? (r[0].values[0][0] as number) : 0;
      return { lastInsertRowid };
    },
    save,
  };
}

function saveToFile(db: SqlJsDatabase) {
  ensureDir();
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_FILE, buffer);
}

let dbPromise: Promise<DbWrapper> | null = null;

export async function getDb(): Promise<DbWrapper> {
  if (dbPromise) return dbPromise;
  dbPromise = (async () => {
    const wasmPath = path.join(process.cwd(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
    const SQL = await initSqlJs({
      locateFile: (file: string) => (file.endsWith('.wasm') ? wasmPath : file),
    });
    let db: SqlJsDatabase;
    if (fs.existsSync(DB_FILE)) {
      const buffer = fs.readFileSync(DB_FILE);
      db = new SQL.Database(buffer);
    } else {
      ensureDir();
      db = new SQL.Database();
      createSchema(db);
      saveToFile(db);
    }
    return createWrapper(db, () => saveToFile(db));
  })();
  return dbPromise;
}

export default { getDb };
