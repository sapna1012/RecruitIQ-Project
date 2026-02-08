import "./Navbar.css";

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="nav-left">
        <span className="page-title">Student Dashboard</span>
      </div>

      <div className="nav-right">
        <input
          type="text"
          placeholder="Search..."
          className="search"
        />
        <div className="profile">
          <div className="avatar">JD</div>
          <span className="name">John Doe</span>
        </div>
      </div>
    </header>
  );
}