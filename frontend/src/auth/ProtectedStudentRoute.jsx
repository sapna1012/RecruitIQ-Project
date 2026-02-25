import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import axios from "axios";

export default function ProtectedAdminRoute() {
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await axios.get("/api/auth/student/me", {
          withCredentials: true,
        });

        console.log("AUTH OK:", res.data);
        setIsAuth(true);
      } catch (error) {
        console.log("AUTH FAILED:", error.response?.data);
        setIsAuth(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) return <p>Checking authentication...</p>;

  return isAuth ? <Outlet /> : <Navigate to="/login/admin" />;
}