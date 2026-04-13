const mongoose = require("mongoose");

const rosterMemberSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
  },
  { _id: false },
);

const teamSchema = new mongoose.Schema(
  {
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tournament",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    coachName: { type: String, trim: true },
    roster: [rosterMemberSchema],
    image_url: { type: String, default: null },
    createdByModerator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

teamSchema.index({ tournament: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Team", teamSchema);
