const Match = require("../models/Match");
const Team = require("../models/Team");
const Tournament = require("../models/Tournament");

/* ═══════════════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════════════ */

/** Current period label based on sport + matchState */
function currentPeriodLabel(sport, state) {
  if (sport === "football")
    return state.half === 1
      ? "1st Half"
      : state.half === 2
        ? "2nd Half"
        : `ET ${state.half - 2}`;
  if (sport === "basketball")
    return state.quarter <= 4 ? `Q${state.quarter}` : `OT${state.quarter - 4}`;
  if (sport === "volleyball") return `Set ${state.currentSet}`;
  if (sport === "padel") return `Set ${(state.padSets?.length ?? 0) + 1}`;
  return "";
}

/** Football: how many minutes in the current half */
function footballHalfMinutes(half) {
  return half <= 2 ? 45 : 15; // extra-time halves are 15 min
}

/** Padel: advance point labels. Returns { homePointLabel, awayPointLabel, gameWon: "home"|"away"|null } */
function advancePadelPoint(hLabel, aLabel, scorer) {
  const order = ["0", "15", "30", "40"];
  let h = hLabel,
    a = aLabel;

  if (scorer === "home") {
    if (h === "40" && a === "40") {
      h = "Ad";
    } else if (h === "Ad") {
      return { homePointLabel: "0", awayPointLabel: "0", gameWon: "home" };
    } else if (a === "Ad") {
      a = "40";
    } // back to deuce
    else if (h === "40") {
      return { homePointLabel: "0", awayPointLabel: "0", gameWon: "home" };
    } else {
      h = order[order.indexOf(h) + 1];
    }
  } else {
    if (a === "40" && h === "40") {
      a = "Ad";
    } else if (a === "Ad") {
      return { homePointLabel: "0", awayPointLabel: "0", gameWon: "away" };
    } else if (h === "Ad") {
      h = "40";
    } else if (a === "40") {
      return { homePointLabel: "0", awayPointLabel: "0", gameWon: "away" };
    } else {
      a = order[order.indexOf(a) + 1];
    }
  }
  return { homePointLabel: h, awayPointLabel: a, gameWon: null };
}

/* ═══════════════════════════════════════════════════════════════════════
   PUBLIC ENDPOINTS (unchanged)
   ═══════════════════════════════════════════════════════════════════════ */

// GET /api/matches/results  — any visitor can view
exports.getMatchResults = async (req, res) => {
  try {
    const { tournamentId, status, sport } = req.query;

    const filter = {};
    if (tournamentId) filter.tournament = tournamentId;
    if (status) filter.status = status;
    if (sport) filter.sport = sport;

    const matches = await Match.find(filter)
      .sort({ scheduledAt: -1 })
      .populate("tournament", "name sport")
      .populate("homeTeam", "name image_url")
      .populate("awayTeam", "name image_url")
      .populate("winnerTeam", "name")
      .lean();

    return res.json({ count: matches.length, matches });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// GET /api/matches/live  — any visitor can see live matches
exports.getLiveMatches = async (req, res) => {
  try {
    const { sport } = req.query;
    const filter = { status: "in_progress" };
    if (sport) filter.sport = sport;

    const matches = await Match.find(filter)
      .sort({ scheduledAt: -1 })
      .populate("tournament", "name sport")
      .populate("homeTeam", "name image_url")
      .populate("awayTeam", "name image_url")
      .lean();

    return res.json({ count: matches.length, matches });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// GET /api/matches/:id  — any visitor can view a single match
exports.getMatchById = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate("tournament", "name sport")
      .populate("homeTeam", "name roster image_url")
      .populate("awayTeam", "name roster image_url")
      .populate("winnerTeam", "name")
      .lean();

    if (!match) {
      return res.status(404).json({ error: "Match not found" });
    }

    return res.json({ match });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// GET /api/matches/statistics
exports.getMatchStatistics = async (req, res) => {
  try {
    const { tournamentId } = req.query;

    const filter = tournamentId ? { tournament: tournamentId } : {};
    const matches = await Match.find(filter).lean();

    const completed = matches.filter((m) => m.status === "completed");
    const totalScore = completed.reduce(
      (sum, m) => sum + (m.homeScore || 0) + (m.awayScore || 0),
      0,
    );

    return res.json({
      statistics: {
        totalMatches: matches.length,
        completedMatches: completed.length,
        liveMatches: matches.filter((m) => m.status === "in_progress").length,
        scheduledMatches: matches.filter((m) => m.status === "scheduled")
          .length,
        totalScore,
        avgScorePerCompletedMatch: completed.length
          ? Number((totalScore / completed.length).toFixed(2))
          : 0,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// ─── MODERATOR + ADMIN ──────────────────────────────────────

// POST /api/matches/fixtures  — create a new fixture
exports.createFixture = async (req, res) => {
  try {
    const { tournament, homeTeam, awayTeam } = req.body;

    if (homeTeam === awayTeam) {
      return res
        .status(400)
        .json({ error: "Home and away teams must be different" });
    }

    const [tournamentDoc, homeTeamDoc, awayTeamDoc] = await Promise.all([
      Tournament.findById(tournament),
      Team.findById(homeTeam),
      Team.findById(awayTeam),
    ]);

    if (!tournamentDoc) {
      return res.status(404).json({ error: "Tournament not found" });
    }

    if (!homeTeamDoc || !awayTeamDoc) {
      return res.status(404).json({ error: "One or both teams not found" });
    }

    if (
      homeTeamDoc.tournament.toString() !== tournamentDoc._id.toString() ||
      awayTeamDoc.tournament.toString() !== tournamentDoc._id.toString()
    ) {
      return res
        .status(400)
        .json({ error: "Teams must belong to the tournament" });
    }

    const fixture = await Match.create({
      ...req.body,
      sport: tournamentDoc.sport, // auto-set sport from tournament
    });

    return res.status(201).json({ message: "Fixture created", fixture });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// PATCH /api/matches/fixtures/:id  — edit fixture details (venue, date, etc.)
exports.updateFixture = async (req, res) => {
  try {
    const fixture = await Match.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!fixture) {
      return res.status(404).json({ error: "Fixture not found" });
    }

    return res.json({ message: "Fixture updated", fixture });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// PATCH /api/matches/:id/live-score  — moderator updates score during a live match
exports.updateLiveScore = async (req, res) => {
  try {
    const { homeScore, awayScore, status, scorers } = req.body;

    const match = await Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ error: "Match not found" });
    }

    // Only allow updates on scheduled or already-in-progress matches
    if (!["scheduled", "in_progress"].includes(match.status)) {
      return res
        .status(400)
        .json({ error: "Cannot update a match that is completed / cancelled" });
    }

    if (homeScore !== undefined) match.homeScore = Number(homeScore);
    if (awayScore !== undefined) match.awayScore = Number(awayScore);
    if (Array.isArray(scorers)) match.scorers = scorers;

    // Allow moderator to start or keep the match in progress
    match.status = status === "completed" ? "completed" : "in_progress";

    // Track who updated
    match.updatedBy = req.user._id;

    // If completing, calculate winner
    if (match.status === "completed") {
      if (match.homeScore > match.awayScore) {
        match.winnerTeam = match.homeTeam;
      } else if (match.awayScore > match.homeScore) {
        match.winnerTeam = match.awayTeam;
      } else {
        match.winnerTeam = null; // draw
      }
    }

    await match.save();

    return res.json({ message: "Score updated", match });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// PATCH /api/matches/:id/complete  — finalise a match
exports.completeMatch = async (req, res) => {
  try {
    const { homeScore, awayScore, scorers } = req.body;

    const match = await Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ error: "Match not found" });
    }

    if (homeScore !== undefined) match.homeScore = Number(homeScore);
    if (awayScore !== undefined) match.awayScore = Number(awayScore);
    if (Array.isArray(scorers)) match.scorers = scorers;

    match.status = "completed";
    match.updatedBy = req.user._id;

    if (match.homeScore > match.awayScore) {
      match.winnerTeam = match.homeTeam;
    } else if (match.awayScore > match.homeScore) {
      match.winnerTeam = match.awayTeam;
    } else {
      match.winnerTeam = null;
    }

    await match.save();

    return res.json({ message: "Match completed", match });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

/* ═══════════════════════════════════════════════════════════════════════
   SPORT-AWARE MODERATION ENDPOINTS
   ═══════════════════════════════════════════════════════════════════════ */

// ─── PATCH /api/matches/:id/start ────────────────────────────
exports.startMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: "Match not found" });
    if (match.status !== "scheduled")
      return res
        .status(400)
        .json({ error: "Match already started or completed" });

    const { format } = req.body; // optional, for basketball "NBA"/"FIBA"

    match.status = "in_progress";
    if (!match.matchState) match.matchState = {};
    match.matchState.clockRunning = true;
    match.matchState.startedAt = new Date();
    match.matchState.elapsedSeconds = 0;

    // Sport-specific initial period
    if (match.sport === "football") {
      match.matchState.half = 1;
    } else if (match.sport === "basketball") {
      match.matchState.quarter = 1;
      match.matchState.format = format === "NBA" ? "NBA" : "FIBA";
    } else if (match.sport === "volleyball") {
      match.matchState.currentSet = 1;
      match.matchState.homeSetScore = 0;
      match.matchState.awaySetScore = 0;
    } else if (match.sport === "padel") {
      match.matchState.homePointLabel = "0";
      match.matchState.awayPointLabel = "0";
      match.matchState.homeGames = 0;
      match.matchState.awayGames = 0;
      match.matchState.padSets = [];
      if (req.body.superTiebreak) match.matchState.superTiebreak = true;
    }

    match.events.push({
      type: "match_start",
      period: currentPeriodLabel(match.sport, match.matchState),
      scoreAfter: { home: 0, away: 0 },
      description: "Match started",
    });

    match.updatedBy = req.user._id;
    await match.save();
    return res.json({ message: "Match started", match });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ─── PATCH /api/matches/:id/pause ────────────────────────────
exports.pauseMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: "Match not found" });
    if (match.status !== "in_progress")
      return res.status(400).json({ error: "Match is not in progress" });

    const st = match.matchState;
    if (!st.clockRunning)
      return res.status(400).json({ error: "Clock already paused" });

    st.clockRunning = false;
    st.pausedAt = new Date();
    // accumulate elapsed time
    if (st.startedAt) {
      st.elapsedSeconds =
        (st.elapsedSeconds || 0) +
        Math.round((Date.now() - new Date(st.startedAt).getTime()) / 1000);
    }

    match.events.push({
      type: "pause",
      period: currentPeriodLabel(match.sport, st),
      scoreAfter: { home: match.homeScore, away: match.awayScore },
      description: req.body.reason || "Match paused",
    });

    match.markModified("matchState");
    match.updatedBy = req.user._id;
    await match.save();
    return res.json({ message: "Match paused", match });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ─── PATCH /api/matches/:id/resume ───────────────────────────
exports.resumeMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: "Match not found" });
    if (match.status !== "in_progress")
      return res.status(400).json({ error: "Match is not in progress" });

    const st = match.matchState;
    if (st.clockRunning)
      return res.status(400).json({ error: "Clock already running" });

    st.clockRunning = true;
    st.startedAt = new Date(); // reset clock reference
    st.pausedAt = undefined;

    match.events.push({
      type: "resume",
      period: currentPeriodLabel(match.sport, st),
      scoreAfter: { home: match.homeScore, away: match.awayScore },
      description: "Match resumed",
    });

    match.markModified("matchState");
    match.updatedBy = req.user._id;
    await match.save();
    return res.json({ message: "Match resumed", match });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ─── PATCH /api/matches/:id/end-period ───────────────────────
// Football: end half. Basketball: end quarter. Volleyball: end set. Padel: handled automatically.
exports.endPeriod = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: "Match not found" });
    if (match.status !== "in_progress")
      return res.status(400).json({ error: "Match is not in progress" });

    const st = match.matchState;
    const period = currentPeriodLabel(match.sport, st);

    match.events.push({
      type: "period_end",
      period,
      scoreAfter: { home: match.homeScore, away: match.awayScore },
      description: `${period} ended`,
    });

    // Pause clock between periods
    st.clockRunning = false;
    if (st.startedAt) {
      st.elapsedSeconds =
        (st.elapsedSeconds || 0) +
        Math.round((Date.now() - new Date(st.startedAt).getTime()) / 1000);
    }

    if (match.sport === "volleyball") {
      // Record set score
      const setData = {
        set: st.currentSet,
        home: st.homeSetScore,
        away: st.awaySetScore,
        winner: st.homeSetScore > st.awaySetScore ? "home" : "away",
      };
      st.setScores.push(setData);
      if (setData.winner === "home") st.homeSetsWon += 1;
      else st.awaySetsWon += 1;

      // Reset for next set
      st.homeSetScore = 0;
      st.awaySetScore = 0;
    }

    match.markModified("matchState");
    match.updatedBy = req.user._id;
    await match.save();
    return res.json({ message: `${period} ended`, match });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ─── PATCH /api/matches/:id/start-period ─────────────────────
exports.startPeriod = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: "Match not found" });
    if (match.status !== "in_progress")
      return res.status(400).json({ error: "Match is not in progress" });

    const st = match.matchState;

    if (match.sport === "football") st.half += 1;
    else if (match.sport === "basketball") st.quarter += 1;
    else if (match.sport === "volleyball") st.currentSet += 1;

    st.clockRunning = true;
    st.startedAt = new Date();

    // Reset period fouls for basketball
    if (match.sport === "basketball") {
      st.homeFouls = 0;
      st.awayFouls = 0;
    }

    const period = currentPeriodLabel(match.sport, st);

    match.events.push({
      type: "period_start",
      period,
      scoreAfter: { home: match.homeScore, away: match.awayScore },
      description: `${period} started`,
    });

    match.markModified("matchState");
    match.updatedBy = req.user._id;
    await match.save();
    return res.json({ message: `${period} started`, match });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ─── PATCH /api/matches/:id/log-event ────────────────────────
// The core endpoint — logs any sport-specific event
exports.logEvent = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: "Match not found" });
    if (match.status !== "in_progress")
      return res.status(400).json({ error: "Match is not in progress" });

    const {
      type,
      team,
      playerName,
      points: rawPoints,
      description,
      matchMinute,
    } = req.body;
    if (!type) return res.status(400).json({ error: "Event type is required" });

    const st = match.matchState;
    const isHomeTeam = team === match.homeTeam.toString();
    let scoreDelta = 0;

    // ── Sport-specific score logic ─────────────────────────────
    switch (match.sport) {
      case "football": {
        const goalTypes = ["goal", "penalty_goal", "free_kick_goal"];
        if (goalTypes.includes(type)) {
          scoreDelta = 1;
          if (isHomeTeam) match.homeScore += 1;
          else match.awayScore += 1;
          if (playerName) match.scorers.push({ playerName, team, points: 1 });
        } else if (type === "own_goal") {
          scoreDelta = 1;
          // Own goal goes to OPPONENT
          if (isHomeTeam) match.awayScore += 1;
          else match.homeScore += 1;
        }
        break;
      }
      case "basketball": {
        const pts =
          type === "3pt"
            ? 3
            : type === "2pt"
              ? 2
              : type === "free_throw"
                ? 1
                : 0;
        if (pts > 0) {
          scoreDelta = pts;
          if (isHomeTeam) match.homeScore += pts;
          else match.awayScore += pts;
          if (playerName) match.scorers.push({ playerName, team, points: pts });
        }
        if (type === "personal_foul" || type === "technical_foul") {
          if (isHomeTeam) st.homeFouls += 1;
          else st.awayFouls += 1;
        }
        if (type === "timeout") {
          if (isHomeTeam) st.homeTimeouts += 1;
          else st.awayTimeouts += 1;
        }
        break;
      }
      case "volleyball": {
        const scoringTypes = [
          "ace",
          "attack_kill",
          "block_point",
          "opponent_error",
        ];
        const errorTypes = ["service_error"];
        if (scoringTypes.includes(type)) {
          scoreDelta = 1;
          if (isHomeTeam) {
            st.homeSetScore += 1;
            match.homeScore += 1;
          } else {
            st.awaySetScore += 1;
            match.awayScore += 1;
          }
        } else if (errorTypes.includes(type)) {
          scoreDelta = 1;
          // Error gives point to opponent
          if (isHomeTeam) {
            st.awaySetScore += 1;
            match.awayScore += 1;
          } else {
            st.homeSetScore += 1;
            match.homeScore += 1;
          }
        }
        break;
      }
      case "padel": {
        const padelScoring = ["point_won", "serve_ace"];
        const padelErrors = ["double_fault"];
        let scorerSide = null;

        if (padelScoring.includes(type)) {
          scorerSide = isHomeTeam ? "home" : "away";
        } else if (padelErrors.includes(type)) {
          scorerSide = isHomeTeam ? "away" : "home"; // error = point to opponent
        }

        if (scorerSide && !st.tiebreakActive) {
          const result = advancePadelPoint(
            st.homePointLabel,
            st.awayPointLabel,
            scorerSide,
          );
          st.homePointLabel = result.homePointLabel;
          st.awayPointLabel = result.awayPointLabel;

          if (result.gameWon) {
            if (result.gameWon === "home") st.homeGames += 1;
            else st.awayGames += 1;
            // Check set win (first to 6, 2-game lead, or 7-6 via tiebreak handled elsewhere)
            const hg = st.homeGames,
              ag = st.awayGames;
            if ((hg >= 6 || ag >= 6) && Math.abs(hg - ag) >= 2) {
              const setWinner = hg > ag ? "home" : "away";
              st.padSets.push({
                set: (st.padSets?.length ?? 0) + 1,
                homeGames: hg,
                awayGames: ag,
                winner: setWinner,
              });
              if (setWinner === "home") st.homePadSetsWon += 1;
              else st.awayPadSetsWon += 1;
              st.homeGames = 0;
              st.awayGames = 0;
              if (setWinner === "home") match.homeScore += 1;
              else match.awayScore += 1;
              scoreDelta = 1;
            } else if (hg === 6 && ag === 6) {
              st.tiebreakActive = true;
              st.homeTBPoints = 0;
              st.awayTBPoints = 0;
            }
          }
        } else if (scorerSide && st.tiebreakActive) {
          // Tiebreak scoring (first to 7, 2-point lead; super = first to 10)
          if (scorerSide === "home") st.homeTBPoints += 1;
          else st.awayTBPoints += 1;
          const target = st.superTiebreak ? 10 : 7;
          const hp = st.homeTBPoints,
            ap = st.awayTBPoints;
          if ((hp >= target || ap >= target) && Math.abs(hp - ap) >= 2) {
            const tbWinner = hp > ap ? "home" : "away";
            st.padSets.push({
              set: (st.padSets?.length ?? 0) + 1,
              homeGames: st.homeGames,
              awayGames: st.awayGames,
              winner: tbWinner,
              tiebreak: true,
            });
            if (tbWinner === "home") {
              st.homePadSetsWon += 1;
              match.homeScore += 1;
            } else {
              st.awayPadSetsWon += 1;
              match.awayScore += 1;
            }
            st.homeGames = 0;
            st.awayGames = 0;
            st.tiebreakActive = false;
            st.homeTBPoints = 0;
            st.awayTBPoints = 0;
            scoreDelta = 1;
          }
        }
        break;
      }
    }

    // ── Push event ─────────────────────────────────────────────
    match.events.push({
      type,
      team: team || undefined,
      playerName: playerName || undefined,
      points: scoreDelta,
      description: description || type.replace(/_/g, " "),
      period: currentPeriodLabel(match.sport, st),
      matchMinute: matchMinute ?? undefined,
      scoreAfter: { home: match.homeScore, away: match.awayScore },
    });

    match.markModified("matchState");
    match.updatedBy = req.user._id;
    await match.save();

    return res.json({ message: "Event logged", match });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ─── PATCH /api/matches/:id/undo-event ───────────────────────
exports.undoLastEvent = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: "Match not found" });
    if (match.events.length === 0)
      return res.status(400).json({ error: "No events to undo" });

    const lastEvent = match.events[match.events.length - 1];

    // Prevent undoing structural events
    if (
      ["match_start", "match_end", "period_start", "period_end"].includes(
        lastEvent.type,
      )
    ) {
      return res
        .status(400)
        .json({ error: `Cannot undo ${lastEvent.type} event` });
    }

    // Reverse score if it was a scoring event
    if (lastEvent.points && lastEvent.points > 0) {
      const wasHomeTeam =
        lastEvent.team &&
        lastEvent.team.toString() === match.homeTeam.toString();
      const sport = match.sport;

      if (sport === "football") {
        if (lastEvent.type === "own_goal") {
          if (wasHomeTeam) match.awayScore = Math.max(0, match.awayScore - 1);
          else match.homeScore = Math.max(0, match.homeScore - 1);
        } else {
          if (wasHomeTeam) match.homeScore = Math.max(0, match.homeScore - 1);
          else match.awayScore = Math.max(0, match.awayScore - 1);
        }
      } else if (sport === "basketball") {
        if (wasHomeTeam)
          match.homeScore = Math.max(0, match.homeScore - lastEvent.points);
        else match.awayScore = Math.max(0, match.awayScore - lastEvent.points);
      } else if (sport === "volleyball") {
        // Determine who actually got the point
        const errorTypes = ["service_error"];
        if (errorTypes.includes(lastEvent.type)) {
          // Error gave point to opponent
          if (wasHomeTeam) {
            match.awayScore = Math.max(0, match.awayScore - 1);
            match.matchState.awaySetScore = Math.max(
              0,
              match.matchState.awaySetScore - 1,
            );
          } else {
            match.homeScore = Math.max(0, match.homeScore - 1);
            match.matchState.homeSetScore = Math.max(
              0,
              match.matchState.homeSetScore - 1,
            );
          }
        } else {
          if (wasHomeTeam) {
            match.homeScore = Math.max(0, match.homeScore - 1);
            match.matchState.homeSetScore = Math.max(
              0,
              match.matchState.homeSetScore - 1,
            );
          } else {
            match.awayScore = Math.max(0, match.awayScore - 1);
            match.matchState.awaySetScore = Math.max(
              0,
              match.matchState.awaySetScore - 1,
            );
          }
        }
      }
      // Padel undo is complex (game/set state) — skip detailed reversal, just remove event
      // For simple point reversal in padel we'd need full state replay — out of scope for undo
    }

    // Remove from scorers if applicable
    if (lastEvent.playerName && lastEvent.points > 0) {
      const idx = match.scorers.findIndex(
        (s) =>
          s.playerName === lastEvent.playerName &&
          s.team?.toString() === lastEvent.team?.toString(),
      );
      if (idx !== -1) match.scorers.splice(idx, 1);
    }

    // Remove the event
    match.events.pop();

    match.markModified("matchState");
    match.updatedBy = req.user._id;
    await match.save();

    return res.json({ message: "Last event undone", undone: lastEvent, match });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ─── PATCH /api/matches/:id/end-match ────────────────────────
exports.endMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: "Match not found" });
    if (match.status !== "in_progress")
      return res.status(400).json({ error: "Match is not in progress" });

    match.status = "completed";
    const st = match.matchState;
    st.clockRunning = false;

    // Calculate winner
    if (match.homeScore > match.awayScore) match.winnerTeam = match.homeTeam;
    else if (match.awayScore > match.homeScore)
      match.winnerTeam = match.awayTeam;
    else match.winnerTeam = null;

    match.events.push({
      type: "match_end",
      scoreAfter: { home: match.homeScore, away: match.awayScore },
      description: `Match ended — ${match.homeScore} : ${match.awayScore}`,
    });

    match.markModified("matchState");
    match.updatedBy = req.user._id;
    await match.save();

    return res.json({ message: "Match ended", match });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};
