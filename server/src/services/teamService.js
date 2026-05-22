import Team from "../models/Team.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { generateSecureToken } from "../utils/tokens.js";
import { paginatedResponse } from "../utils/pagination.js";

const slugify = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 50);

export const createTeam = async ({ name, description }, ownerId) => {
  let slug = slugify(name);
  const exists = await Team.findOne({ slug });
  if (exists) slug = `${slug}-${Date.now().toString(36)}`;

  const team = await Team.create({
    name,
    slug,
    description,
    owner: ownerId,
    members: [{ user: ownerId, role: "admin" }],
  });

  await User.findByIdAndUpdate(ownerId, { $addToSet: { teams: team._id } });
  return team.populate("members.user", "name email avatar");
};

export const inviteMember = async (teamId, { email, role }, invitedBy) => {
  const team = await Team.findById(teamId);
  if (!team) throw new ApiError(404, "Team not found");

  const token = generateSecureToken();
  team.pendingInvites.push({
    email,
    role: role || "member",
    token,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    invitedBy,
  });
  await team.save();

  return { email, token, expiresAt: team.pendingInvites.at(-1).expiresAt };
};

export const acceptInvite = async (token, userId) => {
  const team = await Team.findOne({ "pendingInvites.token": token });
  if (!team) throw new ApiError(404, "Invite not found");

  const invite = team.pendingInvites.find((i) => i.token === token);
  if (!invite || invite.expiresAt < new Date()) {
    throw new ApiError(400, "Invite expired or invalid");
  }

  const user = await User.findById(userId);
  if (user.email !== invite.email) {
    throw new ApiError(403, "Invite email does not match your account");
  }

  const alreadyMember = team.members.some((m) => m.user.toString() === userId);
  if (!alreadyMember) {
    team.members.push({ user: userId, role: invite.role });
    await User.findByIdAndUpdate(userId, { $addToSet: { teams: team._id } });
  }

  team.pendingInvites = team.pendingInvites.filter((i) => i.token !== token);
  await team.save();
  return team;
};

export const listTeams = async (userId, pagination) => {
  const filter = {
    $or: [{ owner: userId }, { "members.user": userId }],
    isActive: true,
  };
  const [data, total] = await Promise.all([
    Team.find(filter).skip(pagination.skip).limit(pagination.limit).lean(),
    Team.countDocuments(filter),
  ]);
  return paginatedResponse(data, total, pagination.page, pagination.limit);
};
