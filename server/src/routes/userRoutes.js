import express from "express";
import * as userController from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";
import { uploadAvatar } from "../middleware/upload.js";

const router = express.Router();

router.use(protect);
router.patch("/profile", userController.updateProfile);
router.post("/avatar", (req, res, next) => {
  uploadAvatar(req, res, (err) => (err ? next(err) : next()));
}, userController.uploadAvatar);

export default router;
