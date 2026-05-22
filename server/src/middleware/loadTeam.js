import Team from "../models/Team.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const loadTeam = asyncHandler(async (req, _res, next) => {
  const team = await Team.findById(req.params.teamId);
  if (!team || !team.isActive) {
    throw new ApiError(404, "Team not found");
  }
  req.teamDoc = team;
  next();
});
