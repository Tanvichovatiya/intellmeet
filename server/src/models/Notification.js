import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["meeting_invite", "task_assigned", "team_invite", "meeting_started", "chat_mention", "system"],
      required: true,
    },
    title: { type: String, required: true },
    body: String,
    data: mongoose.Schema.Types.Mixed,
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, createdAt: -1 });

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
