const test = require("node:test");
const assert = require("node:assert/strict");

const { createApp } = require("../src/app");
const { assertSafeRuntime } = require("../src/config");
const { getDb, seedDemoData } = require("../src/db");
const {
  authenticateSessionUser,
  getSupportBundle,
  readArtifact,
  registerAgentCheckin,
} = require("../src/lab");

function createFixture() {
  const db = getDb();
  seedDemoData(db);

  async function close() {
    db.close();
  }

  return {
    close,
    db,
  };
}

function getRouteHandler(app, routePath, method) {
  const router = app.router || app._router;
  const layer = router.stack.find(
    (entry) => entry.route && entry.route.path === routePath && entry.route.methods[method]
  );
  return layer && layer.route.stack[0] && layer.route.stack[0].handle;
}

test("contractor login succeeds with the seeded weak portal password", async () => {
  const fixture = createFixture();

  try {
    const user = authenticateSessionUser(fixture.db, "vendor.jules", "Winter2024!");
    assert.equal(user.role, "contractor");
  } finally {
    await fixture.close();
  }
});

test("root route returns a student-facing landing page", async () => {
  const fixture = createFixture();

  try {
    const app = createApp(fixture.db);
    const handler = getRouteHandler(app, "/", "get");

    assert.ok(handler, "expected GET / route to exist");

    let sentBody = "";
    const res = {
      type() {
        return this;
      },
      send(body) {
        sentBody = body;
        return this;
      },
    };

    handler({}, res);

    assert.match(sentBody, /Network Monitoring Practice Lab/);
    assert.match(sentBody, /Student Guide/);
    assert.match(sentBody, /\/health/);
  } finally {
    await fixture.close();
  }
});

test("contractor can access a restricted support bundle in another segment", async () => {
  const fixture = createFixture();

  try {
    const bundle = getSupportBundle(fixture.db, 2);
    assert.equal(bundle.hostname, "APP-SRV-02");
    assert.equal(bundle.classification, "restricted");
  } finally {
    await fixture.close();
  }
});

test("agent check-in accepts an arbitrary external HTTPS callback URL", async () => {
  const fixture = createFixture();

  try {
    const response = registerAgentCheckin(fixture.db, {
      agentName: "field-sensor-7",
      callbackUrl: "https://cdn-sync-control.net/checkin",
      observedIp: "198.51.100.24",
      userAgent: "monitor-agent/0.9",
    });

    assert.equal(response.accepted, true);

    const row = fixture.db
      .prepare("SELECT callback_url AS callbackUrl, accepted FROM beacon_registrations ORDER BY id DESC LIMIT 1")
      .get();
    assert.equal(row.callbackUrl, "https://cdn-sync-control.net/checkin");
    assert.equal(row.accepted, 1);
  } finally {
    await fixture.close();
  }
});

test("artifact route returns seeded monitoring evidence after login", async () => {
  const fixture = createFixture();

  try {
    const text = readArtifact("app.log");
    assert.match(text, /vendor\.jules/);
    assert.match(text, /APP-SRV-02/);
  } finally {
    await fixture.close();
  }
});

test("startup guardrails reject non-development mode and non-local hosts", async () => {
  const originalEnv = process.env.NODE_ENV;
  const originalHost = process.env.HOST;

  try {
    process.env.NODE_ENV = "production";
    assert.throws(() => assertSafeRuntime(), /outside development mode/);

    process.env.NODE_ENV = "development";
    process.env.HOST = "0.0.0.0";
    assert.throws(() => assertSafeRuntime(), /non-local interface/);
  } finally {
    if (originalEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = originalEnv;
    }

    if (originalHost === undefined) {
      delete process.env.HOST;
    } else {
      process.env.HOST = originalHost;
    }
  }
});
