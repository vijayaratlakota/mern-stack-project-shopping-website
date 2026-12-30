// runs after auth, so req.user already exists
function adminOnly(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admins only" });
  }

  next();
}

module.exports = { adminOnly };
