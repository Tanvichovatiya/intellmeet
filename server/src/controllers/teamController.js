import * as teamService from "../services/teamService.js";
import Team from "../models/Team.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getPagination } from "../utils/pagination.js";
import * as notificationService from "../services/notificationService.js";

export const createTeam = asyncHandler(async (req, res) => {
  const team = await teamService.createTeam(req.body, req.user._id);
  res.status(201).json({ success: true, team });
});

export const listTeams = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const result = await teamService.listTeams(req.user._id, pagination);
  res.json({ success: true, ...result });
});

export const getTeam = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.teamId)
    .populate("members.user", "name email avatar")
    .populate("owner", "name email");
  if (!team) throw new ApiError(404, "Team not found");
  res.json({ success: true, team });
});

export const inviteMember = asyncHandler(async (req, res) => {
  const invite = await teamService.inviteMember(
    req.params.teamId,
    req.body,
    req.user._id
  );

  const existingUser = await User.findOne({ email: req.body.email });
  if (existingUser) {
    await notificationService.createNotification({
      userId: existingUser._id,
      type: "team_invite",
      title: "Team invitation",
      body: `You've been invited to join a team`,
      data: { teamId: req.params.teamId, token: invite.token },
    });
  }

  res.status(201).json({ success: true, invite: { email: invite.email, expiresAt: invite.expiresAt } });
});

export const acceptInvite = asyncHandler(async (req, res) => {
  const team = await teamService.acceptInvite(req.body.token, req.user._id);
  res.json({ success: true, team });
});
