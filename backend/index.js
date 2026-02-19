


import express from "express";
import cors from "cors";

import examRoutes from "./routes/examRoutes.js";
import questionRoutes from "./routes/questionRoutes.js";
import studentRoutes from "./routes/studentRoutes.js"; 
import domainRoutes from "./routes/domainRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import cookieParser from "cookie-parser";


const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
// Routes
app.use("/api/students", studentRoutes);
app.use("/api/auth", authRoutes);


app.use("/exams", examRoutes);
app.use("/questions", questionRoutes);



// Exams
app.use("/api/exams", examRoutes);

// Questions
app.use("/api/questions", questionRoutes);

// Domains
app.use("/api/domains", domainRoutes);






// Start server
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

