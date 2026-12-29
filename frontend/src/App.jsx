import React, { useEffect, useState } from "react";
import { Routes, Route, Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { GraduationCap, LogOut, Menu, ShieldCheck, X } from "lucide-react";
import api from "./api";
import { Avatar } from "./components/ui";
import { Auth, Home, Apply, Profile, MyApplications, Admin, Courses, Notices } from "./pages/PortalPages";
import { CollegeInfo } from "./pages/CollegeInfo";

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dbOnline, setDbOnline] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const nav = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api.get("/auth/me")
      .then(r => setUser(r.data.user))
      .catch(() => setUser(null))
      .finally(() => setAuthLoading(false));

    api.get("/health")
      .then(r => setDbOnline(Boolean(r.data?.ok && r.data?.database === "connected")))
      .catch(() => setDbOnline(false));
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
      setMenuOpen(false);
      nav("/");
    }
  };

  return (
    <div className="app-shell">
      <header className={`top ${scrolled ? "is-scrolled" : ""}`}>
        <div className="top-inner">
          <Link className="brand" to="/">
            <span className="brand-mark"><GraduationCap size={22} /></span>
            <span>CampusConnect</span>
          </Link>

          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen(o => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <nav className={menuOpen ? "is-open" : ""}>
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/courses">Courses</NavLink>
            <NavLink to="/notices">Notices</NavLink>
            <NavLink to="/about">College Info</NavLink>
            {user && (
              <>
                <NavLink to="/apply">Apply</NavLink>
                <NavLink to="/applications">My applications</NavLink>
                {user.role === "admin" && (
                  <NavLink to="/admin" className="nav-admin">
                    <ShieldCheck size={14} /> Admin
                  </NavLink>
                )}
                <div className="nav-user">
                  <NavLink to="/profile" className="nav-profile-pill">
                    <Avatar name={user.name} size="sm" />
                    <span className="nav-user-name">{user.name?.split(" ")[0]}</span>
                  </NavLink>
                  <button type="button" className="linkbtn logout-btn" onClick={logout} title="Sign out">
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            )}
            {!user && !authLoading && (
              <Link className="nav-cta" to="/auth">
                Sign in / Register
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="page-enter" key={location.pathname}>
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/auth" element={<Auth onLogin={setUser} />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/notices" element={<Notices user={user} />} />
          <Route path="/about" element={<CollegeInfo user={user} />} />
          <Route path="/apply" element={<Apply user={user} authLoading={authLoading} />} />
          <Route path="/profile" element={<Profile user={user} authLoading={authLoading} onUpdate={setUser} />} />
          <Route path="/applications" element={<MyApplications user={user} authLoading={authLoading} />} />
          <Route path="/admin" element={<Admin user={user} authLoading={authLoading} />} />
          <Route path="*" element={
            <section className="panel narrow center-panel">
              <span className="eyebrow">ERROR 404</span>
              <h2>Page not found</h2>
              <p className="muted">The page you are looking for does not exist or has been moved.</p>
              <Link className="btn" to="/">Return home</Link>
            </section>
          } />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Link className="brand footer-logo" to="/">
              <span className="brand-mark"><GraduationCap size={20} /></span>
              <span>CampusConnect</span>
            </Link>
            <p>Modern college information, eligibility checking, and online admission management backed directly by MongoDB Atlas.</p>
            <div className={`db-status ${dbOnline === true ? "online" : dbOnline === false ? "offline" : ""}`}>
              <span className="db-dot" />
              <span>
                {dbOnline === true
                  ? "Database connected"
                  : dbOnline === false
                    ? "Database unreachable"
                    : "Checking connection…"}
              </span>
            </div>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <Link to="/">Home</Link>
            <Link to="/courses">Academic programs</Link>
            <Link to="/notices">Notices & updates</Link>
            <Link to="/about">College info & helpdesk</Link>
          </div>

          <div className="footer-col">
            <h4>Admissions</h4>
            <Link to="/apply">Online application</Link>
            <Link to="/applications">Track status</Link>
            <Link to="/profile">Student profile</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} CampusConnect · College Information & Admission Portal</span>
          <span>Live MongoDB Atlas Persistence</span>
        </div>
      </footer>
    </div>
  );
}
