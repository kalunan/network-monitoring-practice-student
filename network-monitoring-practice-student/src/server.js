const { createApp } = require("./app");
const { assertSafeRuntime, getRuntimeConfig } = require("./config");
const { ensureSeededDatabase } = require("./db");

function startServer() {
  assertSafeRuntime();

  const runtime = getRuntimeConfig();
  const db = ensureSeededDatabase();
  const app = createApp(db);
  const server = app.listen(runtime.port, runtime.host, () => {
    console.warn("WARNING: This practice lab contains intentionally weak security design choices.");
    console.log(`Listening on http://${runtime.host}:${runtime.port}`);
  });

  server.on("close", () => {
    db.close();
  });

  return { app, db, server };
}

if (require.main === module) {
  startServer();
}

module.exports = {
  startServer,
};
