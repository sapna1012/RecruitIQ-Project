import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { findAdminByEmail, createAdmin, updateRefreshToken, findAdminByRefreshToken } from "../models/adminModel.js";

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
      phone_number
    });

    res.status(201).json({ message: "Admin registered successfully" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};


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
      { admin_id: admin.admin_id , role:"admin"},
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
      { admin_id: admin.admin_id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    await updateRefreshToken(admin.admin_id, refreshToken);

    res.json({
      message: "Login successful",
      accessToken,
      refreshToken,
      admin: {
        admin_id: admin.admin_id,
        full_name: admin.full_name,
        email: admin.email
      }
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};


export const logoutAdmin = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: "Refresh token required" });
    }

    // find admin by refresh token
    const rows = await findAdminByRefreshToken(refreshToken);

    if (rows.length === 0) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const admin = rows[0];

    // set refresh_token = NULL
    await updateRefreshToken(admin.admin_id, null);

    res.json({ message: "Logout successful" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};


export const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token required" });
    }

    // check refresh token in DB
    const rows = await findAdminByRefreshToken(refreshToken);

    if (rows.length === 0) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    // verify refresh token
    jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({ message: "Invalid or expired refresh token" });
      }

      // generate new access token
      const newAccessToken = jwt.sign(
        { admin_id: decoded.admin_id },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
      );

      res.json({ accessToken: newAccessToken });
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};