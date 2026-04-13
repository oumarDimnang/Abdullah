const mongoose = require("mongoose");
const Tournament = require("../models/Tournament");
const Team = require("../models/Team");
const Match = require("../models/Match");
const { uploadToCloudinary } = require("../configs/cloudinary");

const buildStandings = async (tournamentId) => {
  const [teams, matches] = await Promise.all([
    Team.find({ tournament: tournamentId }).lean(),
    Match.find({ tournament: tournamentId, status: "completed" })
      .select("homeTeam awayTeam homeScore awayScore")
      .lean(),
  ]);

  const standingsMap = new Map();

  const ensureTeam = (team) => {
    const id = team._id.toString();
    if (!standingsMap.has(id)) {
      standingsMap.set(id, {
        teamId: team._id,
        teamName: team.name,
        teamImageUrl: team.image_url || null,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        scoreFor: 0,
        scoreAgainst: 0,
        scoreDifference: 0,
        points: 0,
      });
    }

    return standingsMap.get(id);
  };

  teams.forEach((team) => ensureTeam(team));

  matches.forEach((match) => {
    const home = standingsMap.get(match.homeTeam.toString());
    const away = standingsMap.get(match.awayTeam.toString());

    if (!home || !away) return;

    home.played += 1;
    away.played += 1;

    home.scoreFor += match.homeScore;
    home.scoreAgainst += match.awayScore;
    away.scoreFor += match.awayScore;
    away.scoreAgainst += match.homeScore;

    if (match.homeScore > match.awayScore) {
      home.won += 1;
      home.points += 3;
      away.lost += 1;
    } else if (match.awayScore > match.homeScore) {
      away.won += 1;
      away.points += 3;
      home.lost += 1;
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
    }
  });

  const standings = Array.from(standingsMap.values()).map((row) => ({
    ...row,
    scoreDifference: row.scoreFor - row.scoreAgainst,
  }));

  standings.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.scoreDifference !== a.scoreDifference) {
      return b.scoreDifference - a.scoreDifference;
    }
    return b.scoreFor - a.scoreFor;
  });

  return standings;
};

exports.searchTournaments = async (req, res) => {
  try {
    const { q, sport, status, location, startDate, endDate } = req.query;

    const filter = {};

    if (q) {
      filter.$text = { $search: q };
    }
    if (sport) filter.sport = sport;
    if (status) filter.status = status;
    if (location) filter.location = new RegExp(location, "i");

    if (startDate || endDate) {
      filter.startDate = {};
      if (startDate) filter.startDate.$gte = new Date(startDate);
      if (endDate) filter.startDate.$lte = new Date(endDate);
    }

    const tournaments = await Tournament.find(filter)
      .sort({ startDate: -1 })
      .populate("createdBy", "username email role")
      .lean();

    return res.json({ count: tournaments.length, tournaments });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getTournamentDetails = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id)
      .populate("createdBy", "username email role")
      .lean();

    if (!tournament) {
      return res.status(404).json({ error: "Tournament not found" });
    }

    const [teamsCount, completedMatches, liveMatches] = await Promise.all([
      Team.countDocuments({ tournament: tournament._id }),
      Match.countDocuments({
        tournament: tournament._id,
        status: "completed",
      }),
      Match.countDocuments({
        tournament: tournament._id,
        status: "in_progress",
      }),
    ]);

    return res.json({
      tournament,
      summary: {
        teamsCount,
        completedMatches,
        liveMatches,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// GET /api/tournaments/:id/teams  — public
exports.getTournamentTeams = async (req, res) => {
  try {
    const teams = await Team.find({ tournament: req.params.id })
      .select("name coachName roster image_url")
      .lean();

    return res.json({ count: teams.length, teams });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// GET /api/tournaments/:id/matches  — public
exports.getTournamentMatches = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { tournament: req.params.id };
    if (status) filter.status = status;

    const matches = await Match.find(filter)
      .sort({ scheduledAt: -1 })
      .populate("homeTeam", "name image_url")
      .populate("awayTeam", "name image_url")
      .populate("winnerTeam", "name")
      .lean();

    return res.json({ count: matches.length, matches });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getTournamentStandings = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id).lean();
    if (!tournament) {
      return res.status(404).json({ error: "Tournament not found" });
    }

    const standings = await buildStandings(tournament._id);

    return res.json({ tournamentId: tournament._id, standings });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getTopScorers = async (req, res) => {
  try {
    const tournamentId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(tournamentId)) {
      return res.status(400).json({ error: "Invalid tournament id" });
    }

    const topScorers = await Match.aggregate([
      {
        $match: {
          tournament: new mongoose.Types.ObjectId(tournamentId),
          status: "completed",
        },
      },
      { $unwind: "$scorers" },
      {
        $group: {
          _id: {
            playerName: "$scorers.playerName",
            team: "$scorers.team",
          },
          totalPoints: { $sum: "$scorers.points" },
        },
      },
      {
        $lookup: {
          from: "teams",
          localField: "_id.team",
          foreignField: "_id",
          as: "teamDoc",
        },
      },
      {
        $project: {
          _id: 0,
          playerName: "$_id.playerName",
          teamId: "$_id.team",
          teamName: { $arrayElemAt: ["$teamDoc.name", 0] },
          teamImageUrl: { $arrayElemAt: ["$teamDoc.image_url", 0] },
          totalPoints: 1,
        },
      },
      { $sort: { totalPoints: -1, playerName: 1 } },
      { $limit: 20 },
    ]);

    return res.json({ count: topScorers.length, topScorers });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getTournamentStatistics = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id).lean();
    if (!tournament) {
      return res.status(404).json({ error: "Tournament not found" });
    }

    const [totals] = await Match.aggregate([
      {
        $match: {
          tournament: new mongoose.Types.ObjectId(req.params.id),
        },
      },
      {
        $group: {
          _id: null,
          totalMatches: { $sum: 1 },
          completedMatches: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
          totalGoals: { $sum: { $add: ["$homeScore", "$awayScore"] } },
        },
      },
    ]);

    return res.json({
      tournamentId: tournament._id,
      statistics: {
        totalMatches: totals?.totalMatches || 0,
        completedMatches: totals?.completedMatches || 0,
        totalGoals: totals?.totalGoals || 0,
        avgGoalsPerMatch: totals?.totalMatches
          ? Number((totals.totalGoals / totals.totalMatches).toFixed(2))
          : 0,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.generateTournamentReport = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id).lean();
    if (!tournament) {
      return res.status(404).json({ error: "Tournament not found" });
    }

    const [standings, topScorers] = await Promise.all([
      buildStandings(tournament._id),
      Match.aggregate([
        {
          $match: {
            tournament: new mongoose.Types.ObjectId(req.params.id),
            status: "completed",
          },
        },
        { $unwind: "$scorers" },
        {
          $group: {
            _id: "$scorers.playerName",
            points: { $sum: "$scorers.points" },
          },
        },
        { $sort: { points: -1 } },
        { $limit: 10 },
      ]),
    ]);

    return res.json({
      tournament,
      reportGeneratedAt: new Date().toISOString(),
      topScorers,
      standings,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.createTournament = async (req, res) => {
  try {
    let image_url = null;
    if (req.file) {
      image_url = await uploadToCloudinary(
        req.file.buffer,
        "scorify/tournaments",
      );
    }

    const tournament = await Tournament.create({
      ...req.body,
      image_url,
      createdBy: req.user._id,
    });

    return res.status(201).json({ message: "Tournament created", tournament });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

exports.updateTournament = async (req, res) => {
  try {
    const updateData = { ...req.body };

    if (req.file) {
      updateData.image_url = await uploadToCloudinary(
        req.file.buffer,
        "scorify/tournaments",
      );
    }

    const tournament = await Tournament.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!tournament) {
      return res.status(404).json({ error: "Tournament not found" });
    }

    return res.json({ message: "Tournament updated", tournament });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

exports.deleteTournament = async (req, res) => {
  try {
    const tournament = await Tournament.findByIdAndDelete(req.params.id);

    if (!tournament) {
      return res.status(404).json({ error: "Tournament not found" });
    }

    await Promise.all([
      Match.deleteMany({ tournament: req.params.id }),
      Team.deleteMany({ tournament: req.params.id }),
    ]);

    return res.json({ message: "Tournament deleted" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
