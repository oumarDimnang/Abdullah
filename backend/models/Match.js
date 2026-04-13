const mongoose = require("mongoose");

// Generic scorer / point-maker entry (works for goals, points, aces, etc.)
const scorerSchema = new mongoose.Schema(
  {
    playerName: { type: String, required: true, trim: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
    points: { type: Number, default: 1, min: 1 }, // goals in football, points in basketball/padel, etc.
  },
  { _id: false },
);

// ── Event log entry ──────────────────────────────────────────
const matchEventSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: [
        // All sports
        "match_start",
        "match_end",
        "period_start",
        "period_end",
        "pause",
        "resume",
        // Football
        "goal",
        "own_goal",
        "penalty_goal",
        "free_kick_goal",
        "yellow_card",
        "red_card",
        "substitution",
        // Basketball
        "2pt",
        "3pt",
        "free_throw",
        "missed_free_throw",
        "personal_foul",
        "technical_foul",
        "timeout",
        // Volleyball
        "ace",
        "attack_kill",
        "block_point",
        "opponent_error",
        "service_error",
        // Padel
        "point_won",
        "serve_ace",
        "double_fault",
        // Generic
        "score_update",
        "other",
      ],
    },
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
    playerName: { type: String, trim: true },
    points: { type: Number, default: 0 }, // score delta
    description: { type: String, trim: true }, // e.g. "Yellow card", "Timeout"
    period: { type: String, trim: true }, // e.g. "1st Half", "Q2", "Set 3"
    matchMinute: { type: Number }, // elapsed minute (football)
    scoreAfter: {
      // snapshot after this event
      home: { type: Number, default: 0 },
      away: { type: Number, default: 0 },
    },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true },
);

// ── Sport-specific match state ───────────────────────────────
const matchStateSchema = new mongoose.Schema(
  {
    // ── Clock & timing ──
    clockRunning: { type: Boolean, default: false },
    startedAt: Date, // real-world time the match kicked off
    pausedAt: Date,
    elapsedSeconds: { type: Number, default: 0 }, // accumulated seconds (for pause/resume)

    // ── Football ──
    half: { type: Number, default: 0 }, // 0 = not started, 1 = 1st half, 2 = 2nd half, 3+ extra time
    addedTime: { type: Number, default: 0 },

    // ── Basketball ──
    quarter: { type: Number, default: 0 }, // 0 = not started, 1–4 regular, 5+ overtime
    format: { type: String, enum: ["NBA", "FIBA"], default: "FIBA" },
    homeFouls: { type: Number, default: 0 },
    awayFouls: { type: Number, default: 0 },
    homeTimeouts: { type: Number, default: 0 },
    awayTimeouts: { type: Number, default: 0 },

    // ── Volleyball ──
    currentSet: { type: Number, default: 0 }, // 0 = not started, 1–5
    homeSetsWon: { type: Number, default: 0 },
    awaySetsWon: { type: Number, default: 0 },
    setScores: {
      type: [
        {
          set: Number,
          home: { type: Number, default: 0 },
          away: { type: Number, default: 0 },
          winner: { type: String, enum: ["home", "away", null], default: null },
        },
      ],
      default: [],
    },
    homeSetScore: { type: Number, default: 0 }, // points in current set
    awaySetScore: { type: Number, default: 0 },
    serving: { type: String, enum: ["home", "away", null], default: null },

    // ── Padel ──
    homeGames: { type: Number, default: 0 }, // games in current set
    awayGames: { type: Number, default: 0 },
    homePointLabel: { type: String, default: "0" }, // "0","15","30","40","Ad"
    awayPointLabel: { type: String, default: "0" },
    padSets: {
      type: [
        {
          set: Number,
          homeGames: { type: Number, default: 0 },
          awayGames: { type: Number, default: 0 },
          winner: { type: String, enum: ["home", "away", null], default: null },
          tiebreak: { type: Boolean, default: false },
        },
      ],
      default: [],
    },
    homePadSetsWon: { type: Number, default: 0 },
    awayPadSetsWon: { type: Number, default: 0 },
    tiebreakActive: { type: Boolean, default: false },
    homeTBPoints: { type: Number, default: 0 },
    awayTBPoints: { type: Number, default: 0 },
    superTiebreak: { type: Boolean, default: false }, // match tiebreak instead of 3rd set
  },
  { _id: false },
);

const matchSchema = new mongoose.Schema(
  {
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tournament",
      required: true,
    },
    sport: {
      type: String,
      required: true,
      enum: ["football", "basketball", "volleyball", "padel"],
    },
    homeTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    awayTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    venue: { type: String, trim: true },
    scheduledAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ["scheduled", "in_progress", "completed", "postponed", "cancelled"],
      default: "scheduled",
    },
    homeScore: { type: Number, default: 0, min: 0 },
    awayScore: { type: Number, default: 0, min: 0 },
    winnerTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },
    scorers: [scorerSchema],
    events: [matchEventSchema],
    matchState: { type: matchStateSchema, default: () => ({}) },
    // Moderator who last updated the live score
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true },
);

matchSchema.index({ tournament: 1, scheduledAt: 1 });
matchSchema.index({ sport: 1, status: 1 });

module.exports = mongoose.model("Match", matchSchema);
