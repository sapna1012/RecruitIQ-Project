import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  findAdminByEmail,
  createAdmin,
  updateRefreshToken,
  findAdminByRefreshToken
} from "../models/adminModel.js";

/* =========================
   REGISTER ADMIN
========================= */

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

/* =========================
   LOGIN ADMIN
========================= */

export const loginAdmin = async (req, res) => {
  try {
    const rows = await findAdminByEmail(req.body.email);

    if (!rows.length)
      return res.status(401).json({ message: "Invalid credentials" });

    const admin = rows[0];

    const isMatch = await bcrypt.compare(
      req.body.password,
      admin.password_hash
    );

    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const accessToken = jwt.sign(
      { id: admin.admin_id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
      { id: admin.admin_id, role: "admin" },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    await updateRefreshToken(admin.admin_id, refreshToken);

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
    };

    res.cookie("accessToken", accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
  message: "Admin login successful",
  user: {
    id: admin.admin_id,
    full_name: admin.full_name,
    role: "admin",
  },
});

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   LOGOUT ADMIN
========================= */

export const logoutAdmin = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      const rows = await findAdminByRefreshToken(refreshToken);

      if (rows.length > 0) {
        await updateRefreshToken(rows[0].admin_id, null);
      }
    }

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
    };

    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    res.json({ message: "Logout successful" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   REFRESH ACCESS TOKEN
========================= */

export const refreshAdminAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken)
      return res.status(401).json({ message: "Refresh token required" });

    const rows = await findAdminByRefreshToken(refreshToken);
    if (rows.length === 0)
      return res.status(403).json({ message: "Invalid refresh token" });

    jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET,
      async (err, decoded) => {
        if (err)
          return res.status(403).json({
            message: "Invalid or expired refresh token"
          });

        /* 🔥 ROTATE REFRESH TOKEN */
        const newRefreshToken = jwt.sign(
          { id: decoded.id, role: "admin" },
          process.env.JWT_REFRESH_SECRET,
          { expiresIn: "7d" }
        );

        const newAccessToken = jwt.sign(
          { id: decoded.id, role: "admin" },
          process.env.JWT_SECRET,
          { expiresIn: "15m" }
        );

        await updateRefreshToken(decoded.id, newRefreshToken);

        const cookieOptions = {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "Strict",
        };

        res.cookie("accessToken", newAccessToken, {
          ...cookieOptions,
          maxAge: 15 * 60 * 1000,
        });

        res.cookie("refreshToken", newRefreshToken, {
          ...cookieOptions,
          maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.json({ message: "Token refreshed" });
      }
    );

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
