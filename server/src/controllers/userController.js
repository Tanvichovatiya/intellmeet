import User from "../models/User.js";
import { uploadImage, deleteImage } from "../services/cloudinaryService.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, bio } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (bio !== undefined) user.bio = bio;

  await user.save();
  res.json({ success: true, user: user.toPublicJSON() });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Avatar file is required");

  const user = await User.findById(req.user._id);
  if (user.avatar?.publicId) {
    await deleteImage(user.avatar.publicId);
  }

  const result = await uploadImage(req.file.buffer);
  user.avatar = { url: result.secure_url, publicId: result.public_id };
  await user.save();

  res.json({ success: true, avatar: user.avatar });
});
