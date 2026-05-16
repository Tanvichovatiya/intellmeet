import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const participantSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    displayName: String,
    joinedAt: Date,
    leftAt: Date,
    isMuted: { type: Boolean, default: false },
    isVideoOn: { type: Boolean, default: true },
  },
  { _id: false }
);

const meetingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, maxlength: 2000 },
    roomId: {
      type: String,
      unique: true,
      default: () => uuidv4().replace(/-/g, "").slice(0, 12),
      index: true,
    },
    host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", index: true },
    status: {
      type: String,
      enum: ["scheduled", "live", "ended", "cancelled"],
      default: "scheduled",
      index: true,
    },
    scheduledAt: Date,
    startedAt: Date,
    endedAt: Date,
    participants: [participantSchema],
    maxParticipants: { type: Number, default: 50 },
    settings: {
      allowScreenShare: { type: Boolean, default: true },
      allowRecording: { type: Boolean, default: true },
      allowTranscription: { type: Boolean, default: true },
      waitingRoom: { type: Boolean, default: false },
    },
    recordingUrl: String,
    recordingPublicId: String,
    durationMinutes: Number,
  },
  { timestamps: true }
);

meetingSchema.index({ host: 1, createdAt: -1 });
meetingSchema.index({ team: 1, status: 1 });

const Meeting = mongoose.model("Meeting", meetingSchema);
export default Meeting;
