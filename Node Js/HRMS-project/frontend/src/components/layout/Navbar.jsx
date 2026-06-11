import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="brand">
        <Link to="/dashboard">HRMS</Link>
      </div>
      <div className="nav-actions">
        {user ? (
          <>
            <span>{user.name}</span>
            <button className="link-button" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;
