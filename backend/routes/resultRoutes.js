import express from "express";
import { submitExam } from "../controllers/resultController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// protect all routes
router.use(verifyToken);
router.post("/submit", submitExam);

export default router;