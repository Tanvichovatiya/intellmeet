import express from "express";
import * as notificationController from "../controllers/notificationController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.get("/", notificationController.list);
router.patch("/read", notificationController.markRead);
router.patch("/read-all", notificationController.markAllRead);

export default router;
