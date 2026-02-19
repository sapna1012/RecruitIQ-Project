// import Sidebar from "./Sidebar";
// import Navbar from "./Navbar";
// import { Outlet } from "react-router-dom";

// export default function Layout() {
//   return (
//     <>
//       <Sidebar />
//       <Navbar />

//       <main className="main-content">
//         <Outlet />
//       </main>
//     </>
//   );
// }
// src/components/admin/Layout.jsx
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="app-container">
      <Sidebar />
      <Navbar />
      <div className="main-section">
        
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
