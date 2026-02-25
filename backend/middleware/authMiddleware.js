import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  const token = req.cookies.accessToken; // from cookie

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }

    // Support both Admin & Student
    if (decoded.admin_id) {
      req.user = {
        id: decoded.admin_id,
        role: "admin",
      };
    } else if (decoded.student_id) {
      req.user = {
        id: decoded.student_id,
        role: "student",
      };
    } else {
      return res.status(403).json({ message: "Invalid token payload" });
    }

    next();
  });
};