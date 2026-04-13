const express = require("express");
const router = express.Router();
const {
  getAllTeams,
  createTeam,
  assignTeam,
  updateTeam,
  deleteTeam,
  addPlayer,
  removePlayer,
} = require("../controllers/moderatorController");
const { authenticate } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
const upload = require("../middlewares/upload");

// All moderator routes require authentication + moderator or admin role
router.use(authenticate, authorizeRoles("moderator", "admin"));

// Team management
router.get("/teams", getAllTeams);
router.post("/teams", upload.single("image"), createTeam);
router.post("/teams/assign", assignTeam); // assign existing team to a tournament
router.patch("/teams/:id", upload.single("image"), updateTeam);
router.delete("/teams/:id", deleteTeam);

// Player management within a team
router.post("/teams/:id/players", addPlayer);
router.delete("/teams/:id/players/:playerIndex", removePlayer);

module.exports = router;
