const express = require("express");
const router = express.Router();
const {
  getMatchResults,
  getMatchStatistics,
  getLiveMatches,
  getMatchById,
  createFixture,
  updateFixture,
  updateLiveScore,
  completeMatch,
  startMatch,
  pauseMatch,
  resumeMatch,
  endPeriod,
  startPeriod,
  logEvent,
  undoLastEvent,
  endMatch,
} = require("../controllers/matchController");
const { authenticate } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");

const modAuth = [authenticate, authorizeRoles("moderator", "admin")];

// ─── Public (no login required) ─────────────────────────────
router.get("/results", getMatchResults);
router.get("/live", getLiveMatches);
router.get("/statistics", getMatchStatistics);
router.get("/:id", getMatchById);

// ─── Moderator + Admin ──────────────────────────────────────
router.post("/fixtures", ...modAuth, createFixture);
router.patch("/fixtures/:id", ...modAuth, updateFixture);

// Legacy live-score (still works)
router.patch("/:id/live-score", ...modAuth, updateLiveScore);
router.patch("/:id/complete", ...modAuth, completeMatch);

// Sport-aware moderation
router.patch("/:id/start", ...modAuth, startMatch);
router.patch("/:id/pause", ...modAuth, pauseMatch);
router.patch("/:id/resume", ...modAuth, resumeMatch);
router.patch("/:id/end-period", ...modAuth, endPeriod);
router.patch("/:id/start-period", ...modAuth, startPeriod);
router.patch("/:id/log-event", ...modAuth, logEvent);
router.patch("/:id/undo-event", ...modAuth, undoLastEvent);
router.patch("/:id/end-match", ...modAuth, endMatch);

module.exports = router;

module.exports = router;
