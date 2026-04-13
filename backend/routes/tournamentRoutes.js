const express = require("express");
const router = express.Router();
const {
  searchTournaments,
  getTournamentDetails,
  getTournamentStandings,
  getTopScorers,
  getTournamentStatistics,
  getTournamentTeams,
  getTournamentMatches,
  generateTournamentReport,
  createTournament,
  updateTournament,
  deleteTournament,
} = require("../controllers/tournamentController");
const { authenticate } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
const upload = require("../middlewares/upload");

// ─── Public (no login required) ─────────────────────────────
router.get("/", searchTournaments);
router.get("/:id", getTournamentDetails);
router.get("/:id/teams", getTournamentTeams);
router.get("/:id/matches", getTournamentMatches);
router.get("/:id/standings", getTournamentStandings);
router.get("/:id/top-scorers", getTopScorers);
router.get("/:id/statistics", getTournamentStatistics);

// ─── Admin only ─────────────────────────────────────────────
router.post(
  "/",
  authenticate,
  authorizeRoles("admin"),
  upload.single("image"),
  createTournament,
);
router.put(
  "/:id",
  authenticate,
  authorizeRoles("admin"),
  upload.single("image"),
  updateTournament,
);
router.delete("/:id", authenticate, authorizeRoles("admin"), deleteTournament);
router.get(
  "/:id/report",
  authenticate,
  authorizeRoles("admin"),
  generateTournamentReport,
);

module.exports = router;
