import express from "express";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import teamRoutes from "./teamRoutes.js";
import meetingRoutes from "./meetingRoutes.js";
import chatRoutes from "./chatRoutes.js";
import taskRoutes from "./taskRoutes.js";
import notificationRoutes from "./notificationRoutes.js";
import analyticsRoutes from "./analyticsRoutes.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/teams", teamRoutes);
router.use("/meetings", meetingRoutes);
router.use("/meetings/:meetingId", chatRoutes);
router.use("/tasks", taskRoutes);
router.use("/notifications", notificationRoutes);
router.use("/analytics", analyticsRoutes);

export default router;
