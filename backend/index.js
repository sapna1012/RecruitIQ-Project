// server.js 
// import express from "express"; 
// import cors from "cors"; 
// import examRoutes from "./routes/examRoutes.js"; 
// import questionRoutes from "./routes/questionRoutes.js"; 
// const app = express(); app.use(cors()); app.use(express.json()); 
// // Routes 
// app.use("/exams", examRoutes); 
// app.use("/questions", questionRoutes); 
// // Start server 
// // 
// app.listen(5000, () => 
//     { 
        // console.log("Server running on port 5000"); });

        // server.js

import express from "express";
import cors from "cors";

import examRoutes from "./routes/examRoutes.js";
import questionRoutes from "./routes/questionRoutes.js";
import studentRoutes from "./routes/studentRoutes.js"; 
import domainRoutes from "./routes/domainRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/students", studentRoutes);

app.use("/exams", examRoutes);
app.use("/questions", questionRoutes);

// Students
// app.use("/api/students", studentRoutes);

// Exams
app.use("/api/exams", examRoutes);

// Questions
app.use("/api/questions", questionRoutes);

// Domains
app.use("/api/domains", domainRoutes);




// Start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});

