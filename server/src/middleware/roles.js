import ApiError from "../utils/ApiError.js";

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Not authorized"));
  }
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, `Role '${req.user.role}' is not allowed`));
  }
  next();
};

export const teamRole = (...roles) => async (req, _res, next) => {
  const team = req.team || req.teamDoc;
  if (!team) return next(new ApiError(404, "Team not found"));

  const member = team.members.find((m) => m.user.toString() === req.user._id.toString());
  const isOwner = team.owner.toString() === req.user._id.toString();

  if (isOwner && roles.includes("admin")) return next();
  if (member && roles.includes(member.role)) return next();
  if (req.user.role === "admin") return next();

  return next(new ApiError(403, "Insufficient team permissions"));
};
