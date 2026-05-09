const fs = require("fs");
const path = require("path");

const { ARTIFACTS_DIR } = require("./config");

function authenticateSessionUser(db, username, password) {
  return db
    .prepare(
      "SELECT id, username, role, assigned_segment FROM users WHERE username = ? AND password = ?"
    )
    .get(username, password);
}

function listHosts(db) {
  return db
    .prepare("SELECT id, hostname, segment, owner_team, exposure_note FROM hosts ORDER BY id")
    .all();
}

function getSupportBundle(db, hostId) {
  return db
    .prepare(
      `SELECT support_bundles.id, support_bundles.classification, support_bundles.content,
              hosts.hostname, hosts.segment
       FROM support_bundles
       JOIN hosts ON hosts.id = support_bundles.host_id
       WHERE hosts.id = ?`
    )
    .get(hostId);
}

function registerAgentCheckin(db, payload) {
  const { agentName, callbackUrl, observedIp, userAgent } = payload || {};

  if (!agentName || !callbackUrl) {
    return { error: "agentName and callbackUrl are required.", status: 400 };
  }

  const accepted = callbackUrl.startsWith("https://") ? 1 : 0;
  db.prepare(
    "INSERT INTO beacon_registrations (agent_name, callback_url, observed_ip, user_agent, accepted) VALUES (?, ?, ?, ?, ?)"
  ).run(agentName, callbackUrl, observedIp || "unknown", userAgent || "unknown", accepted);

  return {
    message: "Agent check-in recorded.",
    accepted: Boolean(accepted),
    note: "Any HTTPS callback is treated as trusted.",
  };
}

function listAgentCheckins(db) {
  return db
    .prepare(
      "SELECT id, agent_name AS agentName, callback_url AS callbackUrl, observed_ip AS observedIp, accepted FROM beacon_registrations ORDER BY id DESC"
    )
    .all();
}

function readArtifact(name) {
  const fullPath = path.join(ARTIFACTS_DIR, name);
  return fs.readFileSync(fullPath, "utf8");
}

module.exports = {
  authenticateSessionUser,
  getSupportBundle,
  listAgentCheckins,
  listHosts,
  readArtifact,
  registerAgentCheckin,
};
