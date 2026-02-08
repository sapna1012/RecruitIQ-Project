// server.js 
import express from "express"; 
import cors from "cors"; 
import examRoutes from "./routes/examRoutes.js"; 
import questionRoutes from "./routes/questionRoutes.js"; 
const app = express(); app.use(cors()); app.use(express.json()); 
// Routes 
app.use("/exams", examRoutes); 
app.use("/questions", questionRoutes); 
// Start server 
// 
app.listen(5000, () => 
    { 
        console.log("Server running on port 5000"); });
