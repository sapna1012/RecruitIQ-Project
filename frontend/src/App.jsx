import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/admin/Layout";
import Layout_stud from "./components/student/Layout_stud";
import AdminDashboard from "./pages/admin/AdminDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";
import ExamManagement from "./pages/admin/ExamManagement";
import CreateExam from "./pages/admin/CreateExam";
import AddQuestion from "./pages/admin/AddQuestion";
import HomePage from "./home/HomePage";
import Register from "./home/Register";
import Login from "./home/Login";
import ExamInstructions from "./exam/ExamInstructions";
import ExamStart from "./exam/ExamStart";


import "./App.css";
import ExamResult from "./exam/ExamResult";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
        </Route>
        <Route element={<Layout />}>
          <Route path="/AdminDashboard" element={<AdminDashboard />} />

          <Route path="/exams" element={<ExamManagement />} />
          <Route path="/create-exam" element={<CreateExam />} />
          <Route path="/add-question/:examId" element={<AddQuestion />} />
        </Route>

        <Route element={<Layout_stud />}>
          <Route path="/StudentDashboard" element={<StudentDashboard />} />
        </Route>

        <Route>
                  <Route path="/exam/instructions/:examId" element={<ExamInstructions />} />
        <Route path="/exam/start/:examId" element={<ExamStart />} />
        <Route path="/exam-result" element={<ExamResult />} />

       <Route path="/exam/instructions" element={<ExamInstructions />} />
<Route path="/exam/start" element={<ExamStart />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
