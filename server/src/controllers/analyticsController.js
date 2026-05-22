import * as analyticsService from "../services/analyticsService.js";
import asyncHandler from "../utils/asyncHandler.js";

export const teamAnalytics = asyncHandler(async (req, res) => {
  const data = await analyticsService.getTeamAnalytics(
    req.params.teamId,
    req.query.from,
    req.query.to
  );
  res.json({ success: true, analytics: data });
});

export const userAnalytics = asyncHandler(async (req, res) => {
  const data = await analyticsService.getUserAnalytics(req.user._id);
  res.json({ success: true, analytics: data });
});
