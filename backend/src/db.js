const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const dir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dir, { recursive: true });
const db = new Database(path.join(dir, 'confybnb.sqlite'));
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS bnbs (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, county TEXT NOT NULL, area TEXT NOT NULL,
 priceKES INTEGER, description TEXT DEFAULT '', website TEXT DEFAULT '', mapsUrl TEXT DEFAULT '',
 phone TEXT DEFAULT '', whatsapp TEXT DEFAULT '', amenities TEXT DEFAULT '[]', images TEXT DEFAULT '[]',
 sourceUrl TEXT DEFAULT '', createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);
`);
module.exports = db;
