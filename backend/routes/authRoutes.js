import express from "express";

import {
  registerStudentController,
  loginStudent,
  refreshStudentAccessToken
} from "../controllers/studentauthController.js";

import {
  registerAdmin,
  loginAdmin
} from "../controllers/authController.js";

import { getStudentById } from "../models/studentModel.js";
import { getAdminById } from "../models/adminModel.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

/* =========================
   STUDENT AUTH
========================= */
router.post("/student/register", registerStudentController);
router.post("/student/login", loginStudent);

/* =========================
   ADMIN AUTH
========================= */
router.post("/admin/register", registerAdmin);
router.post("/admin/login", loginAdmin);

/* =========================
   COMMON
========================= */

// Refresh token
router.post("/refresh", refreshStudentAccessToken);

// Logout (works for BOTH admin & student)
router.post("/logout", (req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.json({ message: "Logged out successfully" });
});

/* =========================
   GET CURRENT USER (IMPORTANT)
========================= */

router.get("/me", verifyToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id, role } = req.user;

    if (role === "student") {
      const student = await getStudentById(id);

      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      return res.json({
        id: student.student_id,
        full_name: student.full_name,
        role: "student",
      });
    }

    if (role === "admin") {
      const admin = await getAdminById(id);

      if (!admin) {
        return res.status(404).json({ message: "Admin not found" });
      }

      return res.json({
        id: admin.admin_id,
        full_name: admin.full_name,
        role: "admin",
      });
    }

    return res.status(400).json({ message: "Invalid role" });

  } catch (error) {
    console.error("Error in /me:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
