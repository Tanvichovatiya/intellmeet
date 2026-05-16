import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    meeting: { type: mongoose.Schema.Types.ObjectId, ref: "Meeting", required: true, unique: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
    content: { type: String, default: "" },
    lastEditedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const Note = mongoose.model("Note", noteSchema);
export default Note;
