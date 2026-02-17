// import express from "express";
// import { registerAdmin, loginAdmin, logoutAdmin, refreshAccessToken } from "../controllers/authController.js";
// import { verifyToken } from "../middleware/authMiddleware.js";

// const router = express.Router();

// // router.post("/register", registerAdmin);
// // router.post("/login", loginAdmin);
// // router.post("/logout", logoutAdmin);
// router.post("/admin/register", registerAdmin);
// router.post("/admin/login", loginAdmin);
// router.post("/logout", logoutAdmin);
// router.post("/student/register", registerStudent);
// router.post("/student/login", registerStudent);

// // router.post("/interviewer/register", registerInterviewer);
// router.post("/refresh-token", refreshAccessToken);

// router.get("/dashboard", verifyToken, (req, res) => {
//   res.json({ message: "Welcome Admin Dashboard" });
// });

// export default router;

import express from "express";
import {
  registerAdmin,
  loginAdmin,
  logoutAdmin,
  refreshAccessToken
} from "../controllers/authController.js";

import {
  registerStudentController,
  loginStudent
} from "../controllers/studentauthController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin routes
router.post("/admin/register", registerAdmin);
router.post("/admin/login", loginAdmin);
router.post("/logout", logoutAdmin);

// Student routes
router.post("/student/register", registerStudentController);
router.post("/student/login", loginStudent);


// Token refresh
router.post("/refresh-token", refreshAccessToken);

router.get("/dashboard", verifyToken, (req, res) => {
  // req.user set by verifyToken middleware
  res.json({ user: { name: req.user.name, role: req.user.role } });
});

export default router;
