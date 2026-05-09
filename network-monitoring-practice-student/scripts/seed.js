const { getDb, seedDemoData } = require("../src/db");

const db = getDb();
seedDemoData(db);
db.close();

console.log("Seeded network monitoring practice data.");
