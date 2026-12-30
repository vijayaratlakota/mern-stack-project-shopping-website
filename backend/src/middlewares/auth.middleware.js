const jwt = require("jsonwebtoken");

// runs before the controller on any route that needs a login
function auth(req, res, next) {
  // 1. read the header the caller sent
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({ message: "No token sent" });
  }

  // 2. the header looks like "Bearer eyJhbGci..." — take the second half
  const token = header.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Token is malformed" });
  }

  // 3. check the signature and the expiry
  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    // 4. remember who it is, so the controller can use it
    req.user = { id: payload.id, role: payload.role };

    next();
  } catch (error) {
    return res.status(401).json({ message: "Token is invalid or expired" });
  }
}

module.exports = auth;
