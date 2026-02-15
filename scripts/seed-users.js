const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = process.env.DATABASE_PATH || path.join(DB_DIR, 'egoistix.sqlite');
const WASM_PATH = path.join(process.cwd(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');

const USERS = [
  { name: 'Kyloz', codename: 'JUI456', key: '456', code: '7919304' },
  { name: 'Nitrox', codename: 'BFG097', key: '097', code: '0201197' },
  { name: 'AIZEN', codename: 'AIZ777', key: '777', code: '7774466' },
  { name: 'ABIR', codename: 'TRN987', key: '987', code: '7113024' },
  { name: 'RAIZEN', codename: 'RZN007', key: '007', code: '2456891' },
];

async function main() {
  if (!fs.existsSync(DB_FILE)) {
    console.error('Database not found. Run: node scripts/init-admin.js first');
    process.exit(1);
  }

  const SQL = await initSqlJs({
    locateFile: (file) => (file.endsWith('.wasm') ? WASM_PATH : file),
  });

  const buffer = fs.readFileSync(DB_FILE);
  const db = new SQL.Database(buffer);

  for (const u of USERS) {
    const stmt = db.prepare('SELECT id FROM users WHERE key = ? AND codename = ?');
    stmt.bind([u.key, u.codename]);
    let exists = false;
    if (stmt.step()) exists = true;
    stmt.free();

    if (exists) {
      console.log('Skip (exists):', u.name, u.codename);
      continue;
    }
    db.run(
      `INSERT INTO users (name, codename, key, role, monthlySalary, totalSalaryBalance, lastClaimDate, kills, assists, wins, age, bloodGroup, contact)
       VALUES (?, ?, ?, 'user', 0, 0, NULL, 0, 0, 0, 0, '', ?)`,
      [u.name, u.codename, u.key, `CODE: ${u.code}`]
    );
    console.log('Added:', u.name, '- KEY:', u.key, 'CODENAME:', u.codename, 'CODE:', u.code);
  }

  const data = db.export();
  fs.writeFileSync(DB_FILE, Buffer.from(data));
  db.close();
  console.log('\nDone. Database:', DB_FILE);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
