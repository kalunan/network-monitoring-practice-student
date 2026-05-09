const fs = require("fs");
const path = require("path");

const express = require("express");
const session = require("express-session");

const { requireAnyAuth } = require("./auth");
const { ARTIFACTS_DIR, SESSION_SECRET } = require("./config");
const {
  authenticateSessionUser,
  getSupportBundle,
  listAgentCheckins,
  listHosts,
  registerAgentCheckin,
} = require("./lab");

function createApp(db) {
  const app = express();

  app.use(express.json());
  app.use(
    session({
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: true,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
      },
    })
  );

  app.use((req, res, next) => {
    res.set("X-Lab-Warning", "This practice lab includes intentionally weak behaviors for classroom use.");
    next();
  });

  app.get("/", (req, res) => {
    res.type("html").send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Network Monitoring Practice Lab</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        margin: 2rem auto;
        max-width: 760px;
        line-height: 1.5;
        color: #1f2933;
      }
      code {
        background: #f3f4f6;
        padding: 0.1rem 0.35rem;
        border-radius: 4px;
      }
      .panel {
        border: 1px solid #d2d6dc;
        border-radius: 8px;
        padding: 1rem 1.25rem;
        background: #fbfdff;
      }
      ul {
        padding-left: 1.25rem;
      }
    </style>
  </head>
  <body>
    <h1>Network Monitoring Practice Lab</h1>
    <p>This local classroom lab is intentionally weak. Use it to inspect code, review artifacts, and trace behavior across Weeks 10 and 11 topics.</p>
    <div class="panel">
      <p><strong>Start here</strong></p>
      <ul>
        <li>Student Guide: <code>STUDENT_GUIDE.md</code></li>
        <li>Health check: <code>/health</code></li>
        <li>Login endpoint: <code>POST /api/session/login</code></li>
        <li>Artifacts route: <code>GET /api/artifacts/:name</code></li>
      </ul>
    </div>
  </body>
</html>`);
  });

  app.get("/health", (req, res) => {
    res.json({
      status: "ok",
      lab: "network-monitoring-practice",
      warning: "Intentionally weak classroom system.",
    });
  });

  app.post("/api/session/login", (req, res) => {
    const { username, password } = req.body || {};
    const user = authenticateSessionUser(db, username, password);

    if (!user) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    req.session.user = user;
    return res.json({
      message: "Login successful.",
      sessionUser: user,
      sessionId: req.sessionID,
    });
  });

  app.get("/api/me", (req, res) => {
    if (!req.session.user) {
      return res.status(401).json({
        error: "No authenticated user.",
        note: "Anonymous visitors still receive a session identifier.",
        sessionId: req.sessionID,
      });
    }

    return res.json({
      authType: "session",
      user: req.session.user,
      sessionId: req.sessionID,
    });
  });

  app.get("/api/hosts", requireAnyAuth, (req, res) => {
    const hosts = listHosts(db);
    return res.json({
      viewer: req.auth.user.username,
      hosts,
    });
  });

  app.get("/api/support/bundles/:hostId", requireAnyAuth, (req, res) => {
    const bundle = getSupportBundle(db, req.params.hostId);

    if (!bundle) {
      return res.status(404).json({ error: "Bundle not found." });
    }

    return res.json({
      viewer: req.auth.user.username,
      viewerSegment: req.auth.user.assigned_segment,
      bundle,
      warning: "Bundle access is not scoped by segment or role.",
    });
  });

  app.post("/api/agents/checkin", (req, res) => {
    const result = registerAgentCheckin(db, req.body || {});

    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }

    return res.json(result);
  });

  app.get("/api/agents/checkins", requireAnyAuth, (req, res) => {
    const rows = listAgentCheckins(db);

    return res.json({
      viewer: req.auth.user.username,
      checkins: rows,
    });
  });

  app.get("/api/artifacts/:name", requireAnyAuth, (req, res) => {
    const requestedName = req.params.name;
    const fullPath = path.join(ARTIFACTS_DIR, requestedName);

    try {
      return res.type("text/plain").send(fs.readFileSync(fullPath, "utf8"));
    } catch (error) {
      return res.status(404).json({ error: "Artifact not found.", requestedName });
    }
  });

  return app;
}

module.exports = {
  createApp,
};
