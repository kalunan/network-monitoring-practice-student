const path = require("path");

const ROOT_DIR = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT_DIR, "data");
const DB_PATH = path.join(DATA_DIR, "practice-monitoring.sqlite");
const ARTIFACTS_DIR = path.join(ROOT_DIR, "artifacts");
const DEFAULT_HOST = "127.0.0.1";
const DEFAULT_PORT = 3100;
const SESSION_SECRET = process.env.SESSION_SECRET || "practice-session-secret";
const JWT_SECRET = process.env.JWT_SECRET || "practice-demo-jwt-secret";

function getRuntimeConfig() {
  return {
    host: process.env.HOST || DEFAULT_HOST,
    nodeEnv: process.env.NODE_ENV || "development",
    port: Number(process.env.PORT || DEFAULT_PORT),
  };
}

function assertSafeRuntime() {
  const runtime = getRuntimeConfig();

  if (runtime.nodeEnv !== "development") {
    throw new Error(
      `Refusing to start practice lab outside development mode. Received NODE_ENV=${runtime.nodeEnv}.`
    );
  }

  if (!["127.0.0.1", "localhost"].includes(runtime.host)) {
    throw new Error(
      `Refusing to bind practice lab to non-local interface: ${runtime.host}. Use 127.0.0.1 or localhost.`
    );
  }
}

module.exports = {
  ARTIFACTS_DIR,
  DATA_DIR,
  DB_PATH,
  DEFAULT_HOST,
  DEFAULT_PORT,
  JWT_SECRET,
  ROOT_DIR,
  SESSION_SECRET,
  assertSafeRuntime,
  getRuntimeConfig,
};
