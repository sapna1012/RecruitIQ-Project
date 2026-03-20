import db from "../db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  findStudentByEmail,
  createStudent,
  updateStudentRefreshToken,
  findStudentByRefreshToken,
  getExamsByDomain,
  assignExamToStudent,
} from "../models/studentModel.js";

import { getAllStudentsWithDetails } from "../models/studentModel.js";

/* ================= REGISTER STUDENT ================= */
export const registerStudentController = async (req, res) => {
  try {
    const {
      full_name,
      email,
      password,
      phone_number,
      branch,
      college,
      domain_id,
    } = req.body;

    if (
      !full_name ||
      !email ||
      !password ||
      !phone_number ||
      !branch ||
      !college ||
      !domain_id
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existing = await findStudentByEmail(email);
    if (existing.length > 0) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const studentId = await createStudent({
      full_name,
      email,
      phone_number,
      branch,
      college,
      domain_id,
      password_hash: hashedPassword,
    });

    // Get domain exams
    const exams = await getExamsByDomain(domain_id);

    // Assign exams to student
    for (let exam of exams) {
      await assignExamToStudent(studentId, exam.exam_id);
    }

    res.status(201).json({ message: "Student registered successfully" });
  } catch (error) {
    console.error("Register student error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= LOGIN STUDENT ================= */
export const loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    const rows = await findStudentByEmail(email);
    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const student = rows[0];

    const isMatch = await bcrypt.compare(password, student.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const accessToken = jwt.sign(
      { student_id: student.student_id, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: "15m" },
    );

    const refreshToken = jwt.sign(
      { student_id: student.student_id, role: "student" },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" },
    );

    await updateStudentRefreshToken(student.student_id, refreshToken);

    // Get domain exams
    const exams = await getExamsByDomain(student.domain_id);

    // Assign exams to student
    for (let exam of exams) {
      await assignExamToStudent(student.student_id, exam.exam_id);
    }

    // Cookies
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false, // true in production
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      message: "Login successful",
      student: {
        student_id: student.student_id,
        full_name: student.full_name,
        email: student.email,
        domain_id: student.domain_id,
      },
    });
  } catch (error) {
    console.error("Login student error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= LOGOUT STUDENT ================= */
export const logoutStudent = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(400).json({ message: "Refresh token required" });
    }

    const rows = await findStudentByRefreshToken(refreshToken);

    if (rows.length === 0) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const student = rows[0];
    await updateStudentRefreshToken(student.student_id, null);

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    res.json({ message: "Logout successful" });
  } catch (error) {
    console.error("Logout student error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= REFRESH ACCESS TOKEN ================= */
export const refreshStudentAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token required" });
    }

    const rows = await findStudentByRefreshToken(refreshToken);

    if (rows.length === 0) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, (err, decoded) => {
      if (err) {
        return res
          .status(403)
          .json({ message: "Invalid or expired refresh token" });
      }

      const newAccessToken = jwt.sign(
        { student_id: decoded.student_id, role: "student" },
        process.env.JWT_SECRET,
        { expiresIn: "15m" },
      );

      res.cookie("accessToken", newAccessToken, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 15 * 60 * 1000,
      });

      res.json({ message: "Access token refreshed" });
    });
  } catch (error) {
    console.error("Refresh token error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const findStudent = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Access denied" });
    }

    const studentId = req.user.id;

    const [rows] = await db.query(
      "SELECT student_id, full_name, email, domain_id FROM students WHERE student_id = ?",
      [studentId],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ student: rows[0] });
  } catch (error) {
    console.error("ME student route error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

//==============================

export const fetchAllStudents = async (req, res) => {
  try {
    const results = await getAllStudentsWithDetails();

    const studentsMap = {};

    results.forEach((row) => {
      if (!studentsMap[row.student_id]) {
        studentsMap[row.student_id] = {
          student_id: row.student_id,
          full_name: row.full_name,
          email: row.email,
          phone_number: row.phone_number,
          branch: row.branch,
          college: row.college,
          domain_name: row.domain_name,
          exams: [],
        };
      }

      if (row.exam_id) {
        studentsMap[row.student_id].exams.push({
          exam_id: row.exam_id,
          exam_title: row.exam_title,
          status: row.assignment_status,
          score: row.score,
          percentage: row.percentage,
        });
      }
    });

    res.json(Object.values(studentsMap));
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};