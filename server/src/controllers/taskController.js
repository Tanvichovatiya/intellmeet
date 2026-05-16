import Task from "../models/Task.js";
import Project from "../models/Project.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

export const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, task: await task.populate("assignee", "name avatar") });
});

export const listTasks = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.team) filter.team = req.query.team;
  if (req.query.project) filter.project = req.query.project;
  if (req.query.meeting) filter.meeting = req.query.meeting;
  if (req.query.assignee) filter.assignee = req.query.assignee;

  const [data, total] = await Promise.all([
    Task.find(filter).populate("assignee", "name avatar").skip(skip).limit(limit).sort({ order: 1 }),
    Task.countDocuments(filter),
  ]);
  res.json({ success: true, ...paginatedResponse(data, total, page, limit) });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate(
    "assignee",
    "name avatar"
  );
  if (!task) throw new ApiError(404, "Task not found");
  res.json({ success: true, task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw new ApiError(404, "Task not found");
  res.json({ success: true, message: "Task deleted" });
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, project });
});

export const listProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({ team: req.params.teamId, isArchived: false });
  res.json({ success: true, projects });
});

export const getProjectBoard = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.projectId);
  if (!project) throw new ApiError(404, "Project not found");

  const tasks = await Task.find({ project: project._id }).populate("assignee", "name avatar").sort({ order: 1 });
  const board = project.columns.map((col) => ({
    ...col.toObject(),
    tasks: tasks.filter((t) => t.columnId === col.id),
  }));

  res.json({ success: true, project, board });
});
