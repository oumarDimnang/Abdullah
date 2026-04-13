const express = require("express");
const router = express.Router();
const {
  register,
  login,
  staffLogin,
  me,
} = require("../controllers/authController");
const { authenticate } = require("../middlewares/authMiddleware");

// Register a new user
router.post("/register", register);

// Login a user
router.post("/login", login);

// Login admin or moderator only
router.post("/staff/login", staffLogin);

// Get currently authenticated profile
router.get("/me", authenticate, me);

module.exports = router;
