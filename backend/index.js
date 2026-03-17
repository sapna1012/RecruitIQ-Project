import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import examRoutes from "./routes/examRoutes.js";
import questionRoutes from "./routes/questionRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import domainRoutes from "./routes/domainRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import resultRoutes from "./routes/resultRoutes.js";

const app = express();
app.use(express.json());
app.use(cookieParser()); // to read cookies

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173", //  your frontend URL
    credentials: true, // allow cookies
  }),
);

app.use("/uploads", express.static("uploads"));
// Routes
app.use("/exams", examRoutes);
app.use("/questions", questionRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/domains", domainRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/results", resultRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});