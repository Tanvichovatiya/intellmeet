import express from "express";
import * as chatController from "../controllers/chatController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router({ mergeParams: true });

router.use(protect);
router.get("/messages", chatController.getMessages);
router.post("/messages", chatController.sendMessage);
router.get("/notes", chatController.getNote);
router.put("/notes", chatController.updateNote);

export default router;
