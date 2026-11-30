import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import NotificationBell from "./NotificationBell";
import ThemeToggle from "./ThemeToggle";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout, isAuthenticated, isRecruiter } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuOpen && !e.target.closest(".avatar-dropdown-wrapper")) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [userMenuOpen]);

  const handleLogout = async () => {
    setMenuOpen(false);
    setUserMenuOpen(false);
    await logout();
    navigate("/login");
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const isActive = (path) => location.pathname === path;
  const toggleMenu = () => setMenuOpen(!menuOpen);
  const toggleUserMenu = () => setUserMenuOpen(!userMenuOpen);

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* Logo */}
        <Link to="/" className="nav-logo">
          <svg
            width="32"
            height="32"
            viewBox="0 0 60 60"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="8" y="8" width="24" height="32" fill="#4fc3f7" rx="3" />
            <line
              x1="13"
              y1="16"
              x2="27"
              y2="16"
              stroke="#0f172a"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="13"
              y1="22"
              x2="27"
              y2="22"
              stroke="#0f172a"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="13"
              y1="28"
              x2="22"
              y2="28"
              stroke="#0f172a"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle
              cx="42"
              cy="30"
              r="14"
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
            />
            <circle
              cx="42"
              cy="30"
              r="7"
              fill="none"
              stroke="#10b981"
              strokeWidth="2"
            />
            <circle cx="42" cy="30" r="3" fill="#10b981" />
          </svg>
          <span>
            ResuMatch <span className="ai-text">AI</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="nav-links desktop-only">
          {isAuthenticated ? (
            <>
              {isRecruiter ? (
                <>
                  <Link
                    to="/recruiter/dashboard"
                    className={`nav-link ${isActive("/recruiter/dashboard") ? "active" : ""}`}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/updates"
                    className={`nav-link ${isActive("/updates") ? "active" : ""}`}
                  >
                    Updates
                  </Link>
                  <Link
                    to="/jobs"
                    className={`nav-link ${isActive("/jobs") ? "active" : ""}`}
                  >
                    Browse Jobs
                  </Link>
                  <Link
                    to="/analytics"
                    className={`nav-link ${isActive("/analytics") ? "active" : ""}`}
                  >
                    Analytics
                  </Link>
                  <Link
                    to="/profile"
                    className={`nav-link ${isActive("/profile") ? "active" : ""}`}
                  >
                    Profile
                  </Link>
                  <Link to="/post-job" className="nav-link post-job-btn">
                    + Post Job
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/dashboard"
                    className={`nav-link ${isActive("/dashboard") ? "active" : ""}`}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/updates"
                    className={`nav-link ${isActive("/updates") ? "active" : ""}`}
                  >
                    Updates
                  </Link>
                  <Link
                    to="/jobs"
                    className={`nav-link ${isActive("/jobs") ? "active" : ""}`}
                  >
                    Jobs
                  </Link>
                  <Link
                    to="/resume"
                    className={`nav-link ${isActive("/resume") ? "active" : ""}`}
                  >
                    Resume
                  </Link>
                  <Link
                    to="/saved"
                    className={`nav-link ${isActive("/saved") ? "active" : ""}`}
                  >
                    Saved
                  </Link>
                  <Link
                    to="/applications"
                    className={`nav-link ${isActive("/applications") ? "active" : ""}`}
                  >
                    Applications
                  </Link>
                  <Link
                    to="/interview-prep"
                    className={`nav-link ${isActive("/interview-prep") ? "active" : ""}`}
                  >
                    Interview Prep
                  </Link>
                  <Link
                    to="/cover-letter"
                    className={`nav-link ${isActive("/cover-letter") ? "active" : ""}`}
                  >
                    Cover Letter
                  </Link>
                  <Link
                    to="/analytics"
                    className={`nav-link ${isActive("/analytics") ? "active" : ""}`}
                  >
                    Analytics
                  </Link>
                  <Link
                    to="/profile"
                    className={`nav-link ${isActive("/profile") ? "active" : ""}`}
                  >
                    Profile
                  </Link>
                </>
              )}

              {/* User Section with Avatar Dropdown */}
              <div className="nav-user">
                <ThemeToggle />
                <NotificationBell />

                <div className="avatar-dropdown-wrapper">
                  <button
                    className="avatar-btn"
                    onClick={toggleUserMenu}
                    aria-label="User menu"
                    type="button"
                  >
                    {getInitials(user?.name)}
                  </button>

                  {userMenuOpen && (
                    <>
                      <div
                        className="avatar-overlay"
                        onClick={() => setUserMenuOpen(false)}
                      ></div>
                      <div className="avatar-dropdown">
                        <div className="avatar-dropdown-header">
                          <div className="avatar-large">
                            {getInitials(user?.name)}
                          </div>
                          <div className="avatar-user-details">
                            <p className="avatar-user-name">{user?.name}</p>
                            <p className="avatar-user-email">{user?.email}</p>
                            <span className="avatar-user-role">
                              {user?.role}
                            </span>
                          </div>
                        </div>

                        <div className="avatar-dropdown-menu">
                          <Link
                            to="/profile"
                            className="avatar-menu-item"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <span className="menu-icon">👤</span>
                            <span>My Profile</span>
                          </Link>
                          <Link
                            to={isRecruiter ? "/recruiter/dashboard" : "/dashboard"}
                            className="avatar-menu-item"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <span className="menu-icon">📊</span>
                            <span>Dashboard</span>
                          </Link>
                          <Link
                            to="/updates"
                            className="avatar-menu-item"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <span className="menu-icon">📢</span>
                            <span>Updates & Alerts</span>
                          </Link>
                        </div>

                        <div className="avatar-dropdown-footer">
                          <button
                            onClick={handleLogout}
                            className="avatar-logout-btn"
                            type="button"
                          >
                            <span className="menu-icon">🚪</span>
                            <span>Logout</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`nav-link ${isActive("/login") ? "active" : ""}`}
              >
                Login
              </Link>
              <Link to="/register" className="nav-link register-btn">
                Register
              </Link>
            </>
          )}
        </div>

        {/* ✅ Mobile Top-Right Actions with Avatar Dropdown */}
        <div className="mobile-nav-actions mobile-only">
          {isAuthenticated && (
            <>
              <ThemeToggle />
              <NotificationBell />

              {/* ✅ Avatar Dropdown (Mobile) */}
              <div className="avatar-dropdown-wrapper">
                <button
                  className="avatar-btn"
                  onClick={toggleUserMenu}
                  aria-label="User menu"
                  type="button"
                >
                  {getInitials(user?.name)}
                </button>

                {userMenuOpen && (
                  <>
                    <div
                      className="avatar-overlay"
                      onClick={() => setUserMenuOpen(false)}
                    ></div>
                    <div className="avatar-dropdown">
                      <div className="avatar-dropdown-header">
                        <div className="avatar-large">
                          {getInitials(user?.name)}
                        </div>
                        <div className="avatar-user-details">
                          <p className="avatar-user-name">{user?.name}</p>
                          <p className="avatar-user-email">{user?.email}</p>
                          <span className="avatar-user-role">
                            {user?.role}
                          </span>
                        </div>
                      </div>

                      <div className="avatar-dropdown-menu">
                        <Link
                          to="/profile"
                          className="avatar-menu-item"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <span className="menu-icon">👤</span>
                          <span>My Profile</span>
                        </Link>
                        <Link
                          to={isRecruiter ? "/recruiter/dashboard" : "/dashboard"}
                          className="avatar-menu-item"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <span className="menu-icon">📊</span>
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          to="/updates"
                          className="avatar-menu-item"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <span className="menu-icon">📢</span>
                          <span>Updates & Alerts</span>
                        </Link>
                      </div>

                      <div className="avatar-dropdown-footer">
                        <button
                          onClick={handleLogout}
                          className="avatar-logout-btn"
                          type="button"
                        >
                          <span className="menu-icon">🚪</span>
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          )}

          <button
            className={`hamburger ${menuOpen ? "open" : ""}`}
            onClick={toggleMenu}
            aria-label="Toggle menu"
            type="button"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      {menuOpen && <div className="mobile-overlay" onClick={toggleMenu}></div>}

      <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
        <div className="mobile-menu-header">
          <Link to="/" className="nav-logo" onClick={() => setMenuOpen(false)}>
            <svg
              width="28"
              height="28"
              viewBox="0 0 60 60"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="8" y="8" width="24" height="32" fill="#4fc3f7" rx="3" />
              <line
                x1="13"
                y1="16"
                x2="27"
                y2="16"
                stroke="#0f172a"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="13"
                y1="22"
                x2="27"
                y2="22"
                stroke="#0f172a"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="13"
                y1="28"
                x2="22"
                y2="28"
                stroke="#0f172a"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle
                cx="42"
                cy="30"
                r="14"
                fill="none"
                stroke="#10b981"
                strokeWidth="3"
              />
              <circle
                cx="42"
                cy="30"
                r="7"
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
              />
              <circle cx="42" cy="30" r="3" fill="#10b981" />
            </svg>
            <span>
              ResuMatch <span className="ai-text">AI</span>
            </span>
          </Link>
          <button
            className="mobile-close"
            onClick={toggleMenu}
            aria-label="Close menu"
            type="button"
          >
            ✕
          </button>
        </div>

        {isAuthenticated ? (
          <>
            <div className="mobile-user-info">
              <div className="user-avatar">{getInitials(user?.name)}</div>
              <div style={{ flex: 1 }}>
                <p className="user-name">{user?.name}</p>
                <p className="user-role">{user?.role}</p>
              </div>
            </div>

            <div className="mobile-links">
              {isRecruiter ? (
                <>
                  <Link
                    to="/recruiter/dashboard"
                    className={`mobile-link ${isActive("/recruiter/dashboard") ? "active" : ""}`}
                  >
                    📊 Dashboard
                  </Link>
                  <Link
                    to="/updates"
                    className={`mobile-link ${isActive("/updates") ? "active" : ""}`}
                  >
                    📢 Updates
                  </Link>
                  <Link
                    to="/jobs"
                    className={`mobile-link ${isActive("/jobs") ? "active" : ""}`}
                  >
                    💼 Browse Jobs
                  </Link>
                  <Link
                    to="/analytics"
                    className={`mobile-link ${isActive("/analytics") ? "active" : ""}`}
                  >
                    📈 Analytics
                  </Link>
                  <Link
                    to="/profile"
                    className={`mobile-link ${isActive("/profile") ? "active" : ""}`}
                  >
                    👤 Profile
                  </Link>
                  <Link to="/post-job" className="mobile-link post-job-mobile">
                    + Post New Job
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/dashboard"
                    className={`mobile-link ${isActive("/dashboard") ? "active" : ""}`}
                  >
                    📊 Dashboard
                  </Link>
                  <Link
                    to="/updates"
                    className={`mobile-link ${isActive("/updates") ? "active" : ""}`}
                  >
                    📢 Updates
                  </Link>
                  <Link
                    to="/jobs"
                    className={`mobile-link ${isActive("/jobs") ? "active" : ""}`}
                  >
                    💼 Jobs
                  </Link>
                  <Link
                    to="/resume"
                    className={`mobile-link ${isActive("/resume") ? "active" : ""}`}
                  >
                    📄 Resume
                  </Link>
                  <Link
                    to="/saved"
                    className={`mobile-link ${isActive("/saved") ? "active" : ""}`}
                  >
                    ⭐ Saved
                  </Link>
                  <Link
                    to="/applications"
                    className={`mobile-link ${isActive("/applications") ? "active" : ""}`}
                  >
                    📋 Applications
                  </Link>
                  <Link
                    to="/interview-prep"
                    className={`mobile-link ${isActive("/interview-prep") ? "active" : ""}`}
                  >
                    🎤 Interview Prep
                  </Link>
                  <Link
                    to="/cover-letter"
                    className={`mobile-link ${isActive("/cover-letter") ? "active" : ""}`}
                  >
                    ✍️ Cover Letter
                  </Link>
                  <Link
                    to="/analytics"
                    className={`mobile-link ${isActive("/analytics") ? "active" : ""}`}
                  >
                    📈 Analytics
                  </Link>
                  <Link
                    to="/profile"
                    className={`mobile-link ${isActive("/profile") ? "active" : ""}`}
                  >
                    👤 Profile
                  </Link>
                </>
              )}
            </div>
          </>
        ) : (
          <div className="mobile-links">
            <Link
              to="/login"
              className="mobile-link"
              onClick={() => setMenuOpen(false)}
            >
              Login
            </Link>
            <Link
              to="/register"
              className="mobile-link post-job-mobile"
              onClick={() => setMenuOpen(false)}
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;