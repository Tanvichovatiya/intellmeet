import mongoose from "mongoose";

const actionItemSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    assigneeName: String,
    dueDate: Date,
    completed: { type: Boolean, default: false },
  },
  { _id: true }
);

const meetingSummarySchema = new mongoose.Schema(
  {
    meeting: { type: mongoose.Schema.Types.ObjectId, ref: "Meeting", required: true, unique: true },
    transcript: { type: String, default: "" },
    summary: { type: String, default: "" },
    keyPoints: [String],
    actionItems: [actionItemSchema],
    aiModel: String,
    accuracyScore: { type: Number, min: 0, max: 100 },
    generatedAt: Date,
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
    errorMessage: String,
  },
  { timestamps: true }
);

const MeetingSummary = mongoose.model("MeetingSummary", meetingSummarySchema);
export default MeetingSummary;
