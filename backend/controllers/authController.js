import db from "../db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  findAdminByEmail,
  createAdmin,
  updateRefreshToken,
  findAdminByRefreshToken,
} from "../models/adminModel.js";

/* ================= REGISTER ADMIN ================= */
export const registerAdmin = async (req, res) => {
  try {
    const { full_name, email, password, phone_number } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const existing = await findAdminByEmail(email);
    if (existing.length > 0) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await createAdmin({
      full_name,
      email,
      password_hash: hashedPassword,
      phone_number,
    });

    res.status(201).json({ message: "Admin registered successfully" });
  } catch (error) {
    console.log("Register admin error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= LOGIN ADMIN ================= */
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const rows = await findAdminByEmail(email);
    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const admin = rows[0];

    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const accessToken = jwt.sign(
      { admin_id: admin.admin_id },
      process.env.JWT_SECRET,
      { expiresIn: "15m" },
    );

    const refreshToken = jwt.sign(
      { admin_id: admin.admin_id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" },
    );

    await updateRefreshToken(admin.admin_id, refreshToken);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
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
      admin: {
        admin_id: admin.admin_id,
        full_name: admin.full_name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.log("Login admin error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= LOGOUT ADMIN ================= */
export const logoutAdmin = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(400).json({ message: "Refresh token required" });
    }

    const rows = await findAdminByRefreshToken(refreshToken);

    if (rows.length === 0) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const admin = rows[0];
    await updateRefreshToken(admin.admin_id, null);

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    res.json({ message: "Logout successful" });
  } catch (error) {
    console.log("Logout admin error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= REFRESH TOKEN ================= */
export const refreshAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token required" });
    }

    const rows = await findAdminByRefreshToken(refreshToken);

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
        { admin_id: decoded.admin_id },
        process.env.JWT_SECRET,
        { expiresIn: "15m" },
      );

      res.cookie("accessToken", newAccessToken, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
      });

      res.json({ message: "Access token refreshed" });
    });
  } catch (error) {
    console.log("Refresh token error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= FIND CURRENT ADMIN ================= */
export const findAdmin = async (req, res) => {
  try {
    const adminId = req.user.id; // 🔴 changed from req.admin.admin_id

    const [rows] = await db.query(
      "SELECT admin_id, full_name, email FROM admins WHERE admin_id = ?",
      [adminId],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Admin not found" });
    }

    console.log("find Admin call :", rows[0]);
    res.json({
      admin: rows[0],
    });
  } catch (error) {
    console.error("ME route error:", error);
    res.status(500).json({ message: "Server error" });
  }
};