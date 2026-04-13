const Team = require("../models/Team");
const Tournament = require("../models/Tournament");
const { uploadToCloudinary } = require("../configs/cloudinary");

// ─── TEAM MANAGEMENT ────────────────────────────────────────

// GET /api/moderator/teams  — all teams created by this moderator (across all tournaments)
exports.getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find({ createdByModerator: req.user._id })
      .populate("tournament", "name sport")
      .sort({ createdAt: -1 });

    return res.json({ count: teams.length, teams });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// POST /api/moderator/teams  — create a new team in a tournament (with optional inline roster)
exports.createTeam = async (req, res) => {
  try {
    const { tournament, roster } = req.body;
    const tournamentDoc = await Tournament.findById(tournament);

    if (!tournamentDoc) {
      return res.status(404).json({ error: "Tournament not found" });
    }

    let image_url = null;
    if (req.file) {
      image_url = await uploadToCloudinary(req.file.buffer, "scorify/teams");
    }

    // Support inline roster sent as JSON string (multipart) or plain array (JSON body)
    let parsedRoster = [];
    if (roster) {
      try {
        parsedRoster = typeof roster === "string" ? JSON.parse(roster) : roster;
      } catch {
        return res
          .status(400)
          .json({ error: "Invalid roster format — must be a JSON array" });
      }
    }

    const team = await Team.create({
      ...req.body,
      roster: parsedRoster,
      image_url,
      createdByModerator: req.user._id,
    });

    return res.status(201).json({ message: "Team created", team });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// POST /api/moderator/teams/assign  — copy an existing team into a tournament
// Useful when you've already built a team and just want to enter it in a new tournament.
// Creates a fresh team doc (same name, coach, roster, image_url) under the target tournament.
exports.assignTeam = async (req, res) => {
  try {
    const { sourceTeamId, targetTournamentId } = req.body;

    if (!sourceTeamId || !targetTournamentId) {
      return res
        .status(400)
        .json({ error: "sourceTeamId and targetTournamentId are required" });
    }

    const [source, targetTournament] = await Promise.all([
      Team.findById(sourceTeamId),
      Tournament.findById(targetTournamentId),
    ]);

    if (!source)
      return res.status(404).json({ error: "Source team not found" });
    if (!targetTournament)
      return res.status(404).json({ error: "Tournament not found" });

    // Prevent duplicate — team with the same name already in that tournament
    const exists = await Team.findOne({
      tournament: targetTournamentId,
      name: source.name,
    });
    if (exists) {
      return res.status(409).json({
        error: `A team named "${source.name}" already exists in that tournament`,
      });
    }

    const newTeam = await Team.create({
      tournament: targetTournamentId,
      name: source.name,
      coachName: source.coachName,
      roster: source.roster,
      image_url: source.image_url,
      createdByModerator: req.user._id,
    });

    return res
      .status(201)
      .json({ message: "Team assigned to tournament", team: newTeam });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// PATCH /api/moderator/teams/:id  — update team name, coach, roster, or image
exports.updateTeam = async (req, res) => {
  try {
    const { roster, coachName, name } = req.body;

    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ error: "Team not found" });
    }

    if (Array.isArray(roster)) {
      team.roster = roster;
    }
    if (coachName !== undefined) {
      team.coachName = coachName;
    }
    if (name !== undefined) {
      team.name = name;
    }

    if (req.file) {
      team.image_url = await uploadToCloudinary(
        req.file.buffer,
        "scorify/teams",
      );
    }

    await team.save();

    return res.json({ message: "Team updated", team });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// DELETE /api/moderator/teams/:id  — remove a team
exports.deleteTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);
    if (!team) {
      return res.status(404).json({ error: "Team not found" });
    }

    return res.json({ message: "Team deleted" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// POST /api/moderator/teams/:id/players  — add a player to a team roster
exports.addPlayer = async (req, res) => {
  try {
    const { fullName, email } = req.body;

    if (!fullName) {
      return res.status(400).json({ error: "Player fullName is required" });
    }

    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ error: "Team not found" });
    }

    team.roster.push({ fullName, email });
    await team.save();

    return res.status(201).json({ message: "Player added", team });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// DELETE /api/moderator/teams/:id/players/:playerIndex  — remove a player by index
exports.removePlayer = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ error: "Team not found" });
    }

    const idx = Number(req.params.playerIndex);
    if (isNaN(idx) || idx < 0 || idx >= team.roster.length) {
      return res.status(400).json({ error: "Invalid player index" });
    }

    team.roster.splice(idx, 1);
    await team.save();

    return res.json({ message: "Player removed", team });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};
