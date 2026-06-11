import { NavLink } from "react-router-dom";

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <nav>
        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "active" : "")}>Dashboard</NavLink>
        <NavLink to="/apply-leave" className={({ isActive }) => (isActive ? "active" : "")}>Apply Leave</NavLink>
        <NavLink to="/leaves" className={({ isActive }) => (isActive ? "active" : "")}>Leave List</NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
