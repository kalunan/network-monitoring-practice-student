const jwt = require("jsonwebtoken");

const { JWT_SECRET } = require("./config");

function readBearerToken(req) {
  const authHeader = req.get("authorization") || "";

  if (!authHeader.startsWith("Bearer ")) {
    return null;
  }

  return authHeader.slice("Bearer ".length);
}

function tryJwtAuth(req) {
  const token = readBearerToken(req);

  if (!token) {
    return null;
  }

  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

function requireAnyAuth(req, res, next) {
  if (req.session && req.session.user) {
    req.auth = { type: "session", user: req.session.user };
    return next();
  }

  const payload = tryJwtAuth(req);
  if (payload) {
    req.auth = { type: "jwt", user: payload };
    return next();
  }

  return res.status(401).json({ error: "Authentication required." });
}

module.exports = {
  requireAnyAuth,
  tryJwtAuth,
};
