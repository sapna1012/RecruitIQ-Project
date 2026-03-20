import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./components/admin/Layout";
import Layout_stud from "./components/student/Layout_stud";
import FullScreenLayout from "./components/student/FullScreenLayout";

import AdminDashboard from "./pages/admin/AdminDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";
import ExamManagement from "./pages/admin/ExamManagement";
import CreateExam from "./pages/admin/CreateExam";
import AddQuestion from "./pages/admin/AddQuestion";
import Candidates from "./pages/admin/Candidates";

import HomePage from "./home/HomePage";
import StudentRegister from "./home/StudentRegister";
import LoginStudent from "./home/LoginStudent";
import LoginAdmin from "./home/LoginAdmin";
import RegisterRole from "./home/RegisterRole";
import AdminRegister from "./home/AdminRegister";
import InterviewerRegister from "./home/InterviewerRegister";

import ExamInstructions from "./exam/ExamInstructions";
import ExamStart from "./exam/ExamStart";
import ExamResult from "./exam/ExamResult";

import ProtectedAdminRoute from "./auth/ProtectedAdminRoute";
import ProtectedStudentRoute from "./auth/ProtectedStudentRoute";
// import AuthRole from "./home/AuthRole";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        {/* <Route path="/:type" element={<AuthRole />} /> */}
        <Route path="/register" element={<RegisterRole />} />
        <Route path="/register/student" element={<StudentRegister />} />
        <Route path="/register/admin" element={<AdminRegister />} />
        <Route path="/register/interviewer" element={<InterviewerRegister />} />
        <Route path="/login/admin" element={<LoginAdmin />} />
        <Route path="/login/student" element={<LoginStudent />} />

        {/* Admin protected routes */}
        <Route element={<ProtectedAdminRoute />}>
          <Route element={<Layout />}>
            <Route path="/AdminDashboard" element={<AdminDashboard />} />
            <Route path="/exams" element={<ExamManagement />} />
            <Route path="/create-exam" element={<CreateExam />} />
             <Route path="/candidates" element={<Candidates />} />
          </Route>

          <Route element={<FullScreenLayout />}>
            <Route path="/add-question/:examId" element={<AddQuestion />} />
          </Route>
        </Route>

        {/* Student protected routes */}
        <Route element={<ProtectedStudentRoute />}>
          <Route element={<Layout_stud />}>
            <Route path="/StudentDashboard" element={<StudentDashboard />} />
          </Route>

          <Route element={<FullScreenLayout />}>
            <Route
              path="/exam/instructions/:examId"
              element={<ExamInstructions />}
            />

            <Route path="/exam/start/:examId" element={<ExamStart />} />
             <Route
      path="/exam-result/:examId"
      element={<ExamResult />}
    />
            <Route path="/exam-result" element={<ExamResult />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;