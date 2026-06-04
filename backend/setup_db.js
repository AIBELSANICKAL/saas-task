const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // 1. Organizations
  db.run(`CREATE TABLE IF NOT EXISTS Organizations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    token_balance INTEGER DEFAULT 0
  )`);

  // 2. Users
  db.run(`CREATE TABLE IF NOT EXISTS Users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    org_id INTEGER,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT CHECK( role IN ('Admin', 'Developer', 'Finance') ) NOT NULL,
    FOREIGN KEY(org_id) REFERENCES Organizations(id)
  )`);

  // 3. API_Keys
  db.run(`CREATE TABLE IF NOT EXISTS API_Keys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    org_id INTEGER,
    key_string TEXT UNIQUE NOT NULL,
    status TEXT CHECK( status IN ('active', 'revoked') ) DEFAULT 'active',
    FOREIGN KEY(org_id) REFERENCES Organizations(id)
  )`);

  // 4. Token_Ledger
  db.run(`CREATE TABLE IF NOT EXISTS Token_Ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    org_id INTEGER,
    api_key_id INTEGER,
    tokens_used INTEGER NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(org_id) REFERENCES Organizations(id),
    FOREIGN KEY(api_key_id) REFERENCES API_Keys(id)
  )`);
  
  console.log("Database schema created successfully.");
});

db.close();
