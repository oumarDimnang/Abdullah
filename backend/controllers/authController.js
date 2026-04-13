const User = require("../models/User");
const jwt = require("jsonwebtoken");

const buildTokenResponse = (user) => {
  const payload = { id: user._id.toString(), role: user.role };
  const token = jwt.sign(payload, process.env.JWT_SECRET || "dev-secret", {
    expiresIn: "1d",
  });

  return {
    token,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
  };
};

exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const user = new User({ username, email, password, role: "user" });
    await user.save();
    res.status(201).json({
      message: "User registered successfully",
      ...buildTokenResponse(user),
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    res.json({ message: "Login successful", ...buildTokenResponse(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.staffLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (!["admin", "moderator"].includes(user.role)) {
      return res
        .status(403)
        .json({ error: "Only Admin and Moderator accounts are allowed" });
    }

    res.json({
      message: "Staff login successful",
      ...buildTokenResponse(user),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.me = async (req, res) => {
  res.json({ user: req.user });
};
