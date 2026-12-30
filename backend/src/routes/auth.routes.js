const express = require("express");
const {
  signupUser,
  signupManager,
} = require("../controllers/signup.controller");
const { login } = require("../controllers/login.controller");

const router = express.Router();

router.post("/user/signup", signupUser);
router.post("/manager/signup", signupManager);
router.post("/login", login);

module.exports = router;
