import express from "express";
import * as analyticsController from "../controllers/analyticsController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/roles.js";

const router = express.Router();

router.use(protect);
router.get("/me", analyticsController.userAnalytics);
router.get("/team/:teamId", authorize("admin", "member"), analyticsController.teamAnalytics);

export default router;
