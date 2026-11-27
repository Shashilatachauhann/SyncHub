const mongoose = require("mongoose");
const { LANGUAGES } = require("../config/languages");

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Snippet name is required"],
      trim: true,
      maxlength: 100,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    language: {
      type: String,
      enum: LANGUAGES,
      default: "javascript",
    },

    code: {
      type: String,
      default: "",
    },

    // Set when the snippet was created by "Save for everyone" in a room
    sourceRoom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      default: undefined,
    },
  },
  {
    timestamps: true,
  }
);

// One snippet per (user, room): saving the room again updates it
// instead of creating a duplicate.
projectSchema.index(
  { owner: 1, sourceRoom: 1 },
  {
    unique: true,
    partialFilterExpression: { sourceRoom: { $type: "objectId" } },
  }
);

const Project = mongoose.model("Project", projectSchema);

module.exports = Project;
