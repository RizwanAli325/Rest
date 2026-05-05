import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { tokens } from "../utils/styles";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  const navStyle = {
    background: tokens.navy,
    color: "#fff",
    padding: "0 1.25rem",
    display: "flex",
    alignItems: "center",
    height: 62,
    boxShadow: "0 2px 12px rgba(0,0,0,0.18)",
    position: "sticky",
    top: 0,
    zIndex: 100,
    fontFamily: "'DM Sans', sans-serif",
  };

  const logoStyle = {
    fontFamily: "'Playfair Display', serif",
    fontSize: "1.25rem",
    fontWeight: 700,
    color: tokens.goldLight,
    marginRight: "auto",
    letterSpacing: "-0.01em",
  };

  const linkBtn = (active) => ({
    display: "inline-flex",
    alignItems: "center",
    padding: "0.38rem 0.85rem",
    borderRadius: 7,
    fontSize: "0.85rem",
    fontWeight: 500,
    border: "none",
    cursor: "pointer",
    background: active ? "rgba(255,255,255,0.15)" : "transparent",
    color: active ? "#fff" : "rgba(255,255,255,0.75)",
    transition: "all 0.15s",
    textDecoration: "none",
  });

  const goldBtn = {
    display: "inline-flex",
    alignItems: "center",
    padding: "0.38rem 1rem",
    borderRadius: 7,
    fontSize: "0.85rem",
    fontWeight: 600,
    border: "none",
    cursor: "pointer",
    background: tokens.gold,
    color: tokens.navy,
    transition: "all 0.15s",
    textDecoration: "none",
  };

  return (
    <nav style={navStyle}>
      <Link to="/" style={logoStyle}>
        🍽 Restaurant Reservations{" "}
      </Link>

      <div style={{ display: "flex", gap: "0.25rem", alignItems: "center" }}>
        {user ? (
          <>
            {!isAdmin && (
              <Link
                to="/my-bookings"
                style={linkBtn(pathname === "/my-bookings")}
              >
                My Bookings
              </Link>
            )}
            {isAdmin && (
              <>
                <Link to="/admin" style={linkBtn(pathname === "/admin")}>
                  Dashboard
                </Link>
                <Link
                  to="/admin/tables"
                  style={linkBtn(pathname.startsWith("/admin/tables"))}
                >
                  Tables
                </Link>
                <Link
                  to="/admin/reservations"
                  style={linkBtn(pathname.startsWith("/admin/reservations"))}
                >
                  Reservations
                </Link>
              </>
            )}
            <span
              style={{
                fontSize: "0.8rem",
                color: "rgba(255,255,255,0.5)",
                margin: "0 0.4rem",
              }}
            >
              {user.name}
            </span>
            <button
              onClick={handleLogout}
              style={{
                ...linkBtn(false),
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={linkBtn(pathname === "/login")}>
              Login
            </Link>
            <Link to="/register" style={goldBtn}>
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
