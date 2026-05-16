import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["admin", "member"], default: "member" },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const inviteSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true },
    role: { type: String, enum: ["admin", "member"], default: "member" },
    token: { type: String, required: true, index: true },
    expiresAt: { type: Date, required: true },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { _id: true }
);

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, unique: true, lowercase: true, index: true },
    description: { type: String, maxlength: 1000 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [memberSchema],
    pendingInvites: [inviteSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

teamSchema.index({ "members.user": 1 });

const Team = mongoose.model("Team", teamSchema);
export default Team;
