import { body, param } from "express-validator";

export const createMeetingValidator = [
  body("title").trim().notEmpty().withMessage("Title is required").isLength({ max: 200 }),
  body("team").optional().isMongoId(),
  body("scheduledAt").optional().isISO8601(),
  body("maxParticipants").optional().isInt({ min: 2, max: 100 }),
];

export const meetingIdValidator = [param("id").isMongoId().withMessage("Invalid meeting ID")];
