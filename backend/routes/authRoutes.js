import express from "express";

// Admin controllers
import {
  registerAdmin,
  loginAdmin,
  logoutAdmin,
  refreshAccessToken,
  findAdmin,
} from "../controllers/authController.js";

// Student controllers
import {
  registerStudentController,
  loginStudent,
  logoutStudent,
  refreshStudentAccessToken,
  findStudent,
} from "../controllers/studentAuthController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

/* =========================
   ADMIN AUTH ROUTES
========================= */
router.post("/admin/register", registerAdmin);
router.post("/admin/login", loginAdmin);
router.post("/admin/logout", logoutAdmin);
router.post("/admin/refresh-token", refreshAccessToken);
router.get("/admin/me", verifyToken, findAdmin);

/* =========================
   STUDENT AUTH ROUTES
========================= */
router.post("/student/register", registerStudentController);
router.post("/student/login", loginStudent);
router.post("/student/logout", logoutStudent);
router.post("/student/refresh-token", refreshStudentAccessToken);
router.get("/student/me", verifyToken, findStudent);

export default router;