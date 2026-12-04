const jwt = require("jsonwebtoken");
const config = require("../config");

function signToken(payload, expiresIn = config.jwt.expiresIn) {
  const token = jwt.sign(payload, config.jwt.secret, { expiresIn });
  const decoded = jwt.decode(token);
  const expiresAt = decoded?.exp ? decoded.exp * 1000 : Date.now() + 2 * 3600 * 1000;
  return { token, expiresAt };
}

function verifyToken(token) {
  return jwt.verify(token, config.jwt.secret);
}

module.exports = {
  signToken,
  verifyToken,
};
