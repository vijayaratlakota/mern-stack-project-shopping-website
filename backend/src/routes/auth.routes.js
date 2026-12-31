const express = require("express");
const auth = require("../middlewares/auth.middleware");
const { adminOnly } = require("../middlewares/role.middleware");
const {
  signupUser,
  signupManager,
} = require("../controllers/signup.controller");
const { login } = require("../controllers/login.controller");
const { refresh } = require("../controllers/refresh.controller");
const { logout } = require("../controllers/logout.controller");
const { me } = require("../controllers/me.controller");
const {
  listPendingManagers,
  approveManager,
} = require("../controllers/approve.controller");

const router = express.Router();

// open to everyone
router.post("/user/signup", signupUser);
router.post("/manager/signup", signupManager);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);

// needs a valid token
router.get("/me", auth, me);

// needs a valid token AND the admin role
router.get("/pending-managers", auth, adminOnly, listPendingManagers);
router.patch("/approve/:id", auth, adminOnly, approveManager);

module.exports = router;
