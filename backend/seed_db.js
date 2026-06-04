const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Seed Organization
  db.run(`INSERT INTO Organizations (name, token_balance) VALUES ('Acme Corp', 50000)`, function(err) {
    if (err) {
      return console.error(err.message);
    }
    const orgId = this.lastID;
    console.log(`Inserted Organization with ID: ${orgId}`);

    // Seed Users
    const users = [
      { email: 'admin@acme.com', role: 'Admin', password: 'hashed_password_1' },
      { email: 'dev@acme.com', role: 'Developer', password: 'hashed_password_2' },
      { email: 'finance@acme.com', role: 'Finance', password: 'hashed_password_3' }
    ];

    const userStmt = db.prepare(`INSERT INTO Users (org_id, email, password_hash, role) VALUES (?, ?, ?, ?)`);
    for (const user of users) {
      userStmt.run(orgId, user.email, user.password, user.role);
    }
    userStmt.finalize();
    console.log("Inserted test users (Admin, Developer, Finance).");

    // Seed API Key (just one for testing)
    const apiKeyStr = 'sk_test_1234567890abcdef';
    db.run(`INSERT INTO API_Keys (org_id, key_string, status) VALUES (?, ?, 'active')`, [orgId, apiKeyStr], function(err) {
      if (err) {
        return console.error(err.message);
      }
      console.log(`Inserted test API Key: ${apiKeyStr}`);
      db.close();
    });
  });
});
