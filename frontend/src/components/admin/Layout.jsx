import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <>
      <Sidebar />
      <Navbar />

      <main className="main-content">
        <Outlet />
      </main>
    </>
  );
}
