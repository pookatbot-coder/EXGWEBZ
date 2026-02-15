const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_FILE = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'egoistix.sqlite');
const WASM_PATH = path.join(process.cwd(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');

console.log('Database: file-based (SQLite via sql.js)');
console.log('Path:', DB_FILE);

if (!fs.existsSync(DB_FILE)) {
  console.log('\nDatabase file does not exist yet. Run: node scripts/init-admin.js');
  process.exit(1);
}

async function main() {
  const SQL = await initSqlJs({
    locateFile: (file) => (file.endsWith('.wasm') ? WASM_PATH : file),
  });
  const buffer = fs.readFileSync(DB_FILE);
  const db = new SQL.Database(buffer);
  const admin = db.exec("SELECT id FROM users WHERE key = '6967' AND codename = '69'");
  db.close();

  if (admin.length && admin[0].values.length) {
    console.log('\nOK. Admin user exists (KEY=6967, CODENAME=69).');
  } else {
    console.log('\nAdmin not found. Run: node scripts/init-admin.js');
  }
  console.log('\nStart app: npm run dev\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
