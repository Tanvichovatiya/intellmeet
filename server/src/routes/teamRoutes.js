import express from "express";
import * as teamController from "../controllers/teamController.js";
import { protect } from "../middleware/auth.js";
import { loadTeam } from "../middleware/loadTeam.js";
import { teamRole } from "../middleware/roles.js";

const router = express.Router();

router.use(protect);
router.post("/", teamController.createTeam);
router.get("/", teamController.listTeams);
router.post("/invites/accept", teamController.acceptInvite);
router.get("/:teamId", loadTeam, teamController.getTeam);
router.post("/:teamId/invite", loadTeam, teamRole("admin"), teamController.inviteMember);

export default router;
