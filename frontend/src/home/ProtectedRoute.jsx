import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export default function ProtectedRoute({ children, roleRequired }) {
  const token = localStorage.getItem("accessToken");

  if (!token) {
    return <Navigate to="/login/student" replace />;
  }

  try {
    const decoded = jwtDecode(token);

    if (decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem("accessToken");
      return <Navigate to="/login/student" replace />;
    }

    if (roleRequired && decoded.role !== roleRequired) {
      return <Navigate to="/" replace />;
    }

    return children;
  } catch (error) {
    localStorage.removeItem("accessToken");
    return <Navigate to="/login/student" replace />;
  }
}
