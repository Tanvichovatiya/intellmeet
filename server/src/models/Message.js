import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    meeting: { type: mongoose.Schema.Types.ObjectId, ref: "Meeting", required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, maxlength: 5000 },
    type: { type: String, enum: ["text", "system", "task"], default: "text" },
    metadata: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

messageSchema.index({ meeting: 1, createdAt: -1 });

const Message = mongoose.model("Message", messageSchema);
export default Message;
