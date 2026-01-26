import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/admin/Layout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ExamManagement from "./pages/admin/ExamManagement";
import CreateExam from "./pages/admin/CreateExam";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<AdminDashboard />} />
          <Route path="/exams" element={<ExamManagement />} />
           <Route path="/create-exam" element={<CreateExam />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
