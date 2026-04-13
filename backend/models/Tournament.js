const mongoose = require("mongoose");

const tournamentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    sport: {
      type: String,
      required: true,
      trim: true,
      enum: ["football", "basketball", "volleyball", "padel"],
    },
    location: { type: String, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["upcoming", "ongoing", "completed", "cancelled"],
      default: "upcoming",
    },
    maxTeams: { type: Number, default: 0 },
    image_url: { type: String, default: null },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

tournamentSchema.index({ name: "text", sport: "text", location: "text" });
tournamentSchema.index({ sport: 1, status: 1, startDate: -1 });

module.exports = mongoose.model("Tournament", tournamentSchema);
