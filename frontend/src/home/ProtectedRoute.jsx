import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, roleRequired }) {
  const [isAuthorized, setIsAuthorized] = useState(null);

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const res = await fetch(
          "http://localhost:5000/api/auth/me",
          {
            method: "GET",
            credentials: "include", // ✅ IMPORTANT
          }
        );

        if (!res.ok) {
          setIsAuthorized(false);
          return;
        }

        const data = await res.json();

        if (roleRequired && data.role !== roleRequired) {
          setIsAuthorized(false);
        } else {
          setIsAuthorized(true);
        }

      } catch (err) {
        setIsAuthorized(false);
      }
    };

    verifyUser();
  }, [roleRequired]);

  if (isAuthorized === null) return <div>Loading...</div>;

  return isAuthorized ? children : <Navigate to="/" />;
}
