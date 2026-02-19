
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../db.js";

import {
  findStudentByEmail,
  registerStudent,
  updateStudentRefreshToken,
  findStudentByRefreshToken,
  getExamsByDomain,
  assignExamToStudent,
} from "../models/studentModel.js";


export const registerStudentController = async (req, res) => {
  try {
    const {
      full_name,
      email,
      phone_number,
      branch,
      college,
      password,
      domain_id,
    } = req.body;

    if (!full_name || !email || !password || !domain_id) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existing = await findStudentByEmail(email);
    if (existing.length > 0) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const studentId = await registerStudent({
      full_name,
      email,
      phone_number,
      branch,
      college,
      password_hash,
      domain_id,
    });

    // Assign exams
    const exams = await getExamsByDomain(domain_id);
    for (let exam of exams) {
      await assignExamToStudent(studentId, exam.exam_id);
    }

    res.status(201).json({
      message: "Student registered & exams assigned",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};


/* =====================================
   LOGIN STUDENT
===================================== */
export const loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    const rows = await findStudentByEmail(email);
    if (rows.length === 0)
      return res.status(401).json({ message: "Invalid email or password" });

    const student = rows[0];

    const isMatch = await bcrypt.compare(password, student.password_hash);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid email or password" });

    const accessToken = jwt.sign(
      { id: student.student_id, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
      { id: student.student_id, role: "student" },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    await updateStudentRefreshToken(student.student_id, refreshToken);

    // 🍪 Set cookies
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false, // true in production
      sameSite: "Lax",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "Lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

   res.json({
  message: "Student login successful",
  student: {
    student_id: student.student_id,
    full_name: student.full_name,
    email: student.email,
  },
});
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};


/* =====================================
   LOGOUT STUDENT
===================================== */
export const logoutStudent = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken)
      return res.status(400).json({ message: "Refresh token required" });

    const rows = await findStudentByRefreshToken(refreshToken);
    if (rows.length > 0) {
      await updateStudentRefreshToken(rows[0].student_id, null);
    }

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    res.json({ message: "Student logged out successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/* =====================================
   REFRESH ACCESS TOKEN
===================================== */
export const refreshStudentAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken)
      return res.status(401).json({ message: "Refresh token required" });

    const rows = await findStudentByRefreshToken(refreshToken);
    if (rows.length === 0)
      return res.status(403).json({ message: "Invalid refresh token" });

    jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET,
      (err, decoded) => {
        if (err)
          return res
            .status(403)
            .json({ message: "Invalid or expired refresh token" });

        const newAccessToken = jwt.sign(
          { id: decoded.id, role: "student" },
          process.env.JWT_SECRET,
          { expiresIn: "15m" }
        );

        res.cookie("accessToken", newAccessToken, {
          httpOnly: true,
          secure: false,
          sameSite: "Lax",
          maxAge: 15 * 60 * 1000,
        });

        res.json({ message: "Token refreshed" });
      }
    );
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
//
export const getStudentByIdController = async (req, res) => {
  try {
    const studentId = req.student_id; // set by verifyToken
    const [rows] = await db.query(
      "SELECT student_id, full_name, email, domain_id FROM students WHERE student_id = ?",
      [studentId],
    );

    if (!rows.length)
      return res.status(404).json({ message: "Student not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
