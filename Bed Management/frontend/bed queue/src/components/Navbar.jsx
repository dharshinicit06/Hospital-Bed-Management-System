import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const userInitials = localStorage.getItem("username")?.charAt(0).toUpperCase() || "A";

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <h2 className="navbar-title">
          <i className="bi bi-hospital" /> Hospital Bed Management
        </h2>
      </div>

      <div className="navbar-right">
        <div className="user-profile" onClick={() => setShowDropdown(!showDropdown)}>
          <div className="user-avatar">{userInitials}</div>
          <span className="username">{localStorage.getItem("username") || "Admin"}</span>
          {showDropdown && (
            <div className="dropdown-menu">
              <button onClick={() => navigate("/dashboard")}>Dashboard</button>
              <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
