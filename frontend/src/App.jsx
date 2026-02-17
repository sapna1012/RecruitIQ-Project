import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/admin/Layout";
import Layout_stud from "./components/student/Layout_stud";
import AdminDashboard from "./pages/admin/AdminDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";
import ExamManagement from "./pages/admin/ExamManagement";
import CreateExam from "./pages/admin/CreateExam";
import AddQuestion from "./pages/admin/AddQuestion";
import HomePage from "./home/HomePage";
import StudentRegister from "./home/StudentRegister";
import LoginStudent from "./home/LoginStudent";
import LoginAdmin from "./home/LoginAdmin";
import ExamInstructions from "./exam/ExamInstructions";
import ExamStart from "./exam/ExamStart";

import RegisterRole from "./home/RegisterRole";

import AdminRegister from "./home/AdminRegister";
import InterviewerRegister from "./home/InterviewerRegister";

import "./App.css";
import ProtectedRoute from "./home/ProtectedRoute";
import ExamResult from "./exam/ExamResult";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<RegisterRole />} />
        <Route path="/register/student" element={<StudentRegister />} />
        <Route path="/register/admin" element={<AdminRegister />} />
        <Route path="/register/interviewer" element={<InterviewerRegister />} />
        <Route path="/login/admin" element={<LoginAdmin />} />
        <Route path="/login/student" element={<LoginStudent />} />

        <Route
          element={
            <ProtectedRoute roleRequired="admin">
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="AdminDashboard" element={<AdminDashboard />} />
          <Route path="exams" element={<ExamManagement />} />
          <Route path="create-exam" element={<CreateExam />} />
          <Route path="add-question/:examId" element={<AddQuestion />} />
        </Route>

        <Route
  element={
    <ProtectedRoute roleRequired="student">
      <Layout_stud />
    </ProtectedRoute>
  }
>
  <Route path="StudentDashboard" element={<StudentDashboard />} />
  <Route path="exam/instructions/:examId" element={<ExamInstructions />} />
  <Route path="exam/start/:examId" element={<ExamStart />} />
  <Route path="exam-result" element={<ExamResult />} />
</Route>


      </Routes>
    </BrowserRouter>
  );
}

export default App;
