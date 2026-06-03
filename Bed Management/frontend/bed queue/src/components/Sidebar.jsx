import { Link, useLocation } from "react-router-dom";
import "../styles/Sidebar.css";

function Sidebar() {
  const location = useLocation();

  const menuItems = [
    { path: "/dashboard", label: "Dashboard", icon: "bi-file-bar-graph" },
    { path: "/patients", label: "Patients", icon: "bi-people-fill" },
    { path: "/doctors", label: "Doctors", icon: "bi-person-badge" },
    { path: "/staff", label: "Staff", icon: "bi-person-workspace" },
    { path: "/departments", label: "Departments", icon: "bi-hospital" },
    { path: "/beds", label: "Beds", icon: "bi-layout-three-columns" },
    { path: "/appointments", label: "Appointments", icon: "bi-calendar-check" },
    { path: "/queue", label: "OPD Queue", icon: "bi-ticket-perforated" },
    { path: "/admissions", label: "Admissions", icon: "bi-journal-medical" },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h3>Menu</h3>
      </div>
      <ul className="sidebar-menu">
        {menuItems.map((item) => (
          <li key={item.path}>
            <Link
              to={item.path}
              className={location.pathname === item.path ? "active" : ""}
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Sidebar;
