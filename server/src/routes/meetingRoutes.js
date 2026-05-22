import express from "express";
import * as meetingController from "../controllers/meetingController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createMeetingValidator, meetingIdValidator } from "../validators/meetingValidators.js";

const router = express.Router();

router.get("/room/:roomId", meetingController.getMeetingByRoom);

router.use(protect);
router.get("/dashboard", meetingController.getDashboard);
router.post("/", createMeetingValidator, validate, meetingController.createMeeting);
router.get("/", meetingController.listMeetings);
router.get("/:id", meetingIdValidator, validate, meetingController.getMeeting);
router.patch("/:id", meetingIdValidator, validate, meetingController.updateMeeting);
router.delete("/:id", meetingIdValidator, validate, meetingController.deleteMeeting);
router.post("/:id/start", meetingIdValidator, validate, meetingController.startMeeting);
router.post("/:id/end", meetingIdValidator, validate, meetingController.endMeeting);
router.post("/:id/join", meetingIdValidator, validate, meetingController.joinMeeting);
router.get("/:id/summary", meetingIdValidator, validate, meetingController.getSummary);
router.post("/:id/ai/generate", meetingIdValidator, validate, meetingController.generateAI);

export default router;
