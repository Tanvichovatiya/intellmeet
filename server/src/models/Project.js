import mongoose from "mongoose";

const columnSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, maxlength: 2000 },
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    columns: {
      type: [columnSchema],
      default: () => [
        { id: "todo", title: "To Do", order: 0 },
        { id: "in_progress", title: "In Progress", order: 1 },
        { id: "done", title: "Done", order: 2 },
      ],
    },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Project = mongoose.model("Project", projectSchema);
export default Project;
