const fs = require("fs");

const Database = require("better-sqlite3");

const { DATA_DIR, DB_PATH } = require("./config");

function ensureDataDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getDb() {
  ensureDataDir();
  return new Database(DB_PATH);
}

function initializeSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      assigned_segment TEXT NOT NULL,
      note TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hosts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hostname TEXT NOT NULL UNIQUE,
      segment TEXT NOT NULL,
      owner_team TEXT NOT NULL,
      exposure_note TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS support_bundles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      host_id INTEGER NOT NULL,
      classification TEXT NOT NULL,
      content TEXT NOT NULL,
      FOREIGN KEY(host_id) REFERENCES hosts(id)
    );

    CREATE TABLE IF NOT EXISTS beacon_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      agent_name TEXT NOT NULL,
      callback_url TEXT NOT NULL,
      observed_ip TEXT NOT NULL,
      user_agent TEXT NOT NULL,
      accepted INTEGER NOT NULL
    );
  `);
}

function clearAllTables(db) {
  db.exec(`
    DELETE FROM beacon_registrations;
    DELETE FROM support_bundles;
    DELETE FROM hosts;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
  `);
}

function seedDemoData(db) {
  initializeSchema(db);
  clearAllTables(db);

  const insertUser = db.prepare(
    "INSERT INTO users (username, password, role, assigned_segment, note) VALUES (?, ?, ?, ?, ?)"
  );
  const insertHost = db.prepare(
    "INSERT INTO hosts (hostname, segment, owner_team, exposure_note) VALUES (?, ?, ?, ?)"
  );
  const insertBundle = db.prepare(
    "INSERT INTO support_bundles (host_id, classification, content) VALUES (?, ?, ?)"
  );

  insertUser.run(
    "analyst.mia",
    "Analyst123!",
    "analyst",
    "monitoring",
    "Blue-team analyst account."
  );
  insertUser.run(
    "vendor.jules",
    "Winter2024!",
    "contractor",
    "dmz",
    "Temporary contractor account still enabled for portal access."
  );
  insertUser.run(
    "lead.rafa",
    "LeadOps123!",
    "ops",
    "server-admin",
    "Operations lead with broad access."
  );

  const dmzHostId = insertHost.run(
    "WEB-GW-01",
    "dmz",
    "web",
    "External portal gateway with exposed support relay."
  ).lastInsertRowid;
  const appHostId = insertHost.run(
    "APP-SRV-02",
    "app",
    "support",
    "Internal support bundle service reachable from the gateway."
  ).lastInsertRowid;
  insertHost.run(
    "MON-COLLECT-01",
    "monitoring",
    "soc",
    "Telemetry collector trusted by field agents."
  );

  insertBundle.run(
    dmzHostId,
    "internal",
    "WEB-GW-01 relay notes: legacy vendor access remains enabled during onboarding week."
  );
  insertBundle.run(
    appHostId,
    "restricted",
    "APP-SRV-02 support bundle: contains service routes, collector token hint, and callback troubleshooting steps."
  );
}

function resetDatabase() {
  if (fs.existsSync(DB_PATH)) {
    fs.rmSync(DB_PATH);
  }

  const db = getDb();
  seedDemoData(db);
  db.close();
}

function ensureSeededDatabase() {
  const db = getDb();
  initializeSchema(db);
  const count = db.prepare("SELECT COUNT(*) AS count FROM users").get().count;

  if (count === 0) {
    seedDemoData(db);
  }

  return db;
}

module.exports = {
  ensureSeededDatabase,
  getDb,
  initializeSchema,
  resetDatabase,
  seedDemoData,
};
