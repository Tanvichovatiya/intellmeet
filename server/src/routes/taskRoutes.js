import express from "express";
import * as taskController from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.post("/", taskController.createTask);
router.get("/", taskController.listTasks);
router.patch("/:id", taskController.updateTask);
router.delete("/:id", taskController.deleteTask);
router.post("/projects", taskController.createProject);
router.get("/projects/team/:teamId", taskController.listProjects);
router.get("/projects/:projectId/board", taskController.getProjectBoard);

export default router;
