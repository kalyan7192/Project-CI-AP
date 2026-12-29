import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { jsPDF } from "jspdf";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  EyeOff,
  FileCheck,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Pencil,
  Phone,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
  User,
  Users,
  X
} from "lucide-react";
import api from "../api";
import campusHeroImg from "../assets/campus-hero.jpg";
import authCampusImg from "../assets/auth-campus.jpg";
import {
  AnimatedNumber,
  ApplicationProgress,
  Avatar,
  ConfirmModal,
  Reveal,
  SkeletonCards,
  StatusBadge,
  Toast
} from "../components/ui";
import { AdminCollegeTab, AdminInquiriesTab, AdminUsersTab } from "./AdminExtras";

const formatNum = n => Number(n || 0).toLocaleString();

function NeedLogin() {
  return (
    <section className="panel narrow center-panel">
      <div className="empty-icon"><Lock size={26} /></div>
      <h2>Sign in required</h2>
      <p className="muted">Please log in with your student or administrator account to access this page.</p>
      <Link className="btn" to="/auth">Sign in / Register <ArrowRight size={16} /></Link>
    </section>
  );
}

function LoadingPanel() {
  return (
    <section className="panel narrow center-panel">
      <div className="spinner-lg" />
      <p className="muted">Loading your session from the database…</p>
    </section>
  );
}

async function openProtectedDocument(appId, doc, onError) {
  try {
    const res = await api.get(`/students/${appId}/documents/${doc._id}/file`, {
      responseType: "blob"
    });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.originalName || "document";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (err) {
    if (onError) onError(err.response?.data?.message || "Could not download document.");
  }
}

/* ==========================================================================
   HOME
   ========================================================================== */
export function Home({ user }) {
  const [courses, setCourses] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/courses").then(r => setCourses(r.data)).catch(() => {}),
      api.get("/notices").then(r => setNotices(r.data)).catch(() => {})
    ]).finally(() => setLoading(false));
  }, []);

  const totalOpenSeats = courses.reduce((sum, c) => sum + Number(c.availableSeats || 0), 0);

  return (
    <>
      <section className="hero">
        <div className="hero-bg-grid" aria-hidden="true" />
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />

        <div className="hero-copy">
          <span className="eyebrow-pill hero-stagger-1">
            <Sparkles size={13} /> Online Admissions Portal
          </span>
          <h1 className="hero-stagger-2">
            Find your future.<br />
            <em>Begin your journey.</em>
          </h1>
          <p className="hero-stagger-3">
            Browse live academic programs, verify eligibility in real time, submit documents securely to our database, and track every stage of your admission.
          </p>
          <div className="actions hero-stagger-4">
            <Link className="btn btn-sheen" to={user ? "/apply" : "/auth"}>
              {user ? "Start application" : "Apply online"} <ArrowRight size={17} />
            </Link>
            <Link className="btn secondary" to="/courses">
              Explore programs
            </Link>
          </div>
        </div>

        <div className="hero-visual hero-stagger-3">
          <div className="hero-photo-frame">
            <img src={campusHeroImg} alt="Modern sunlit university campus courtyard" />
            <div className="hero-photo-overlay" />
          </div>
          <div className="float-card float-card-top">
            <div className="float-icon"><BookOpen size={18} /></div>
            <div>
              <b><AnimatedNumber value={courses.length} /></b>
              <span>Live programs</span>
            </div>
          </div>
          <div className="float-card float-card-bottom">
            <div className="float-icon gold"><Users size={18} /></div>
            <div>
              <b><AnimatedNumber value={totalOpenSeats} /></b>
              <span>Open seats</span>
            </div>
          </div>
        </div>
      </section>

      <Reveal>
        <section className="metrics-band">
          <article className="metric-tile">
            <div className="metric-icon"><BookOpen size={20} /></div>
            <div>
              <b><AnimatedNumber value={courses.length} /></b>
              <span>Academic programs</span>
            </div>
          </article>
          <article className="metric-tile">
            <div className="metric-icon gold"><Users size={20} /></div>
            <div>
              <b><AnimatedNumber value={totalOpenSeats} /></b>
              <span>Available seats</span>
            </div>
          </article>
          <article className="metric-tile">
            <div className="metric-icon"><Bell size={20} /></div>
            <div>
              <b><AnimatedNumber value={notices.length} /></b>
              <span>Active notices</span>
            </div>
          </article>
          <article className="metric-tile">
            <div className="metric-icon"><ShieldCheck size={20} /></div>
            <div>
              <b>GridFS</b>
              <span>Secure doc storage</span>
            </div>
          </article>
        </section>
      </Reveal>

      <Reveal>
        <section className="journey-section">
          <div className="section-head">
            <div>
              <span className="eyebrow">SIMPLE PROCESS</span>
              <h2>Three steps to admission</h2>
            </div>
          </div>
          <div className="journey-grid">
            <article className="journey-card">
              <span className="journey-step">01</span>
              <div className="journey-icon"><User size={20} /></div>
              <h3>Create your account</h3>
              <p>Register securely and save your personal and academic profile details once.</p>
            </article>
            <article className="journey-card">
              <span className="journey-step">02</span>
              <div className="journey-icon"><ClipboardCheck size={20} /></div>
              <h3>Check eligibility & apply</h3>
              <p>Select any listed program to verify minimum percentage criteria and submit online.</p>
            </article>
            <article className="journey-card">
              <span className="journey-step">03</span>
              <div className="journey-icon"><FileCheck size={20} /></div>
              <h3>Upload docs & track</h3>
              <p>Attach supporting PDF/JPG/PNG files, watch status updates live, and download receipts.</p>
            </article>
          </div>
        </section>
      </Reveal>

      <section className="programs-section">
        <Reveal>
          <div className="section-head">
            <div>
              <span className="eyebrow">ACADEMIC PROGRAMS</span>
              <h2>Explore our courses</h2>
            </div>
            <Link className="head-link" to="/courses">View all programs <ArrowRight size={15} /></Link>
          </div>
        </Reveal>

        {loading ? (
          <SkeletonCards count={3} />
        ) : courses.length > 0 ? (
          <div className="cards">
            {courses.slice(0, 3).map((c, idx) => {
              const pct = c.totalSeats ? Math.min(100, (c.availableSeats / c.totalSeats) * 100) : 0;
              return (
                <Reveal delay={idx * 90} key={c._id}>
                  <article className="course card hover-lift">
                    <div className="course-top">
                      <span className="tag">{c.code}</span>
                      <span className={`cap-pill ${c.availableSeats === 0 ? "is-full" : pct < 25 ? "is-low" : ""}`}>
                        {c.availableSeats === 0 ? "Full" : pct < 25 ? "Limited" : "Open"}
                      </span>
                    </div>
                    <h3>{c.name}</h3>
                    <p>{c.description || ""}</p>
                    <div className="seatbar">
                      <span style={{ width: `${pct}%` }} />
                    </div>
                    <div className="course-foot">
                      <span><b>{c.availableSeats}</b> / {c.totalSeats} seats</span>
                      <span>Min. <b>{c.minimumPercentage}%</b></span>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <Reveal>
            <div className="empty-card">
              <div className="empty-icon"><BookOpen size={24} /></div>
              <h3>No programs published yet</h3>
              <p className="muted">Courses added from the Admin dashboard appear here live from MongoDB.</p>
              {user?.role === "admin" && <Link className="btn secondary" to="/admin">Add first course <ArrowRight size={15} /></Link>}
            </div>
          </Reveal>
        )}
      </section>

      <Reveal>
        <section className="notice-strip">
          <div className="notice-strip-left">
            <span className="notice-bell">
              <Bell size={19} />
              {notices.length > 0 && <span className="ping-dot" />}
            </span>
            <div>
              <b>Latest announcement</b>
              <p>{notices[0]?.title || "No notices published yet."}</p>
            </div>
          </div>
          <Link className="notice-link" to="/notices">Read bulletin <ArrowRight size={15} /></Link>
        </section>
      </Reveal>

      <Reveal>
        <section className="cta-banner">
          <div className="cta-banner-inner">
            <div>
              <span className="eyebrow light">READY TO TAKE THE NEXT STEP?</span>
              <h2>Submit your application online today.</h2>
              <p>Everything is stored securely in MongoDB with instant eligibility feedback and downloadable PDF receipts.</p>
            </div>
            <Link className="btn cta-gold" to={user ? "/apply" : "/auth"}>
              {user ? "Go to application form" : "Create student account"} <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </Reveal>
    </>
  );
}

/* ==========================================================================
   AUTH
   ========================================================================== */
export function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const nav = useNavigate();

  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const selectMode = next => {
    setMode(next);
    setError("");
  };

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = mode === "login"
        ? { email: form.email, password: form.password }
        : form;
      const r = await api.post(`/auth/${mode}`, payload);
      onLogin(r.data.user);
      nav(r.data.user?.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to continue");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-split">
      <div className="auth-media">
        <img src={authCampusImg} alt="Sunlit modern university library atrium" />
        <div className="auth-media-overlay">
          <div className="auth-media-brand">
            <GraduationCap size={20} /> CampusConnect
          </div>
          <div className="auth-media-copy">
            <h2>Your academic journey starts in one calm, transparent space.</h2>
            <p>Session cookies are verified directly against MongoDB so your account and documents stay secure.</p>
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="segmented" role="tablist" aria-label="Authentication mode">
          <span className={`segmented-thumb ${mode === "register" ? "is-right" : ""}`} />
          <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "active" : ""} onClick={() => selectMode("login")}>
            Sign in
          </button>
          <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "active" : ""} onClick={() => selectMode("register")}>
            Create account
          </button>
        </div>

        <span className="eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</span>
        <h2>{mode === "login" ? "Sign in to your account" : "Register as a student"}</h2>

        <form onSubmit={submit} className="stack-form">
          {mode === "register" && (
            <label className="field-fade">
              Full name
              <div className="input-icon-wrap">
                <User size={16} />
                <input name="name" placeholder="Enter your full name" value={form.name} onChange={change} required />
              </div>
            </label>
          )}
          <label>
            Email address
            <div className="input-icon-wrap">
              <Mail size={16} />
              <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={change} required />
            </div>
          </label>
          <label>
            Password
            <div className="input-icon-wrap">
              <Lock size={16} />
              <input
                type={showPw ? "text" : "password"}
                name="password"
                placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"}
                value={form.password}
                onChange={change}
                minLength={mode === "register" ? 8 : undefined}
                required
              />
              <button
                type="button"
                className="pw-toggle"
                onClick={() => setShowPw(v => !v)}
                aria-label={showPw ? "Hide password" : "Show password"}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          {error && <p className="error">{error}</p>}

          <button className="btn btn-sheen full-btn" disabled={submitting}>
            {submitting ? <><span className="spinner-sm" /> Please wait…</> : (mode === "login" ? "Sign in" : "Create account")}
          </button>
        </form>
      </div>
    </section>
  );
}

/* ==========================================================================
   COURSES
   ========================================================================== */
export function Courses() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api.get("/courses")
      .then(r => setRows(r.data))
      .catch(() => setError("Could not load courses from database."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = rows.filter(c => {
    const matchesSearch = !search.trim() || [c.name, c.code, c.description, c.eligibility]
      .some(v => String(v || "").toLowerCase().includes(search.toLowerCase()));
    const matchesFilter = filter === "all"
      || (filter === "open" && c.availableSeats > 0)
      || (filter === "full" && c.availableSeats === 0);
    return matchesSearch && matchesFilter;
  });

  return (
    <>
      <div className="page-title">
        <span className="eyebrow">ACADEMIC CATALOG</span>
        <h1>Courses & programs</h1>
        <p>Compare eligibility criteria and real-time seat availability before submitting your application.</p>
      </div>

      {rows.length > 0 && (
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input placeholder="Search by course name, code or eligibility…" value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button type="button" className="clear-x" onClick={() => setSearch("")}><X size={14} /></button>}
          </div>
          <div className="chip-group">
            {[["all", "All"], ["open", "Seats open"], ["full", "Full"]].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`chip ${filter === key ? "active" : ""}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && <p className="error">{error}</p>}

      {loading ? (
        <SkeletonCards count={6} />
      ) : filtered.length > 0 ? (
        <div className="cards">
          {filtered.map((c, idx) => {
            const pct = c.totalSeats ? Math.min(100, (c.availableSeats / c.totalSeats) * 100) : 0;
            return (
              <Reveal delay={(idx % 6) * 60} key={c._id}>
                <article className="card course hover-lift">
                  <div className="course-top">
                    <span className="tag">{c.code}</span>
                    <span className={`cap-pill ${c.availableSeats === 0 ? "is-full" : pct < 25 ? "is-low" : ""}`}>
                      {c.availableSeats === 0 ? "Full" : pct < 25 ? "Limited" : "Open"}
                    </span>
                  </div>
                  <h3>{c.name}</h3>
                  <p>{c.description || ""}</p>
                  <div className="elig-row">
                    <ShieldCheck size={14} />
                    <span><b>Eligibility:</b> {c.eligibility} · Min. {c.minimumPercentage}%</span>
                  </div>
                  <div className="seatbar">
                    <span style={{ width: `${pct}%` }} />
                  </div>
                  <div className="course-foot">
                    <b>{c.availableSeats} / {c.totalSeats} seats</b>
                    {c.availableSeats > 0
                      ? <Link className="apply-link" to={`/apply?course=${c._id}`}>Apply now <ArrowRight size={14} /></Link>
                      : <span className="muted">No seats left</span>}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      ) : (
        <div className="empty-card">
          <div className="empty-icon"><BookOpen size={24} /></div>
          <h3>{rows.length ? "No matching courses" : "No courses available yet"}</h3>
          <p className="muted">
            {rows.length
              ? "Try clearing your search or switching the availability filter."
              : "Courses created by an administrator will appear here immediately."}
          </p>
        </div>
      )}
    </>
  );
}

/* ==========================================================================
   APPLY
   ========================================================================== */
export function Apply({ user, authLoading }) {
  const [searchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    fullName: "",
    dateOfBirth: "",
    phone: "",
    address: "",
    qualification: "",
    percentage: "",
    course: searchParams.get("course") || ""
  });
  const [toast, setToast] = useState(null);
  const [submittedApp, setSubmittedApp] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/courses").then(r => setCourses(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setForm(prev => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        dateOfBirth: prev.dateOfBirth || user.dateOfBirth || "",
        phone: prev.phone || user.phone || "",
        address: prev.address || user.address || ""
      }));
    }
  }, [user]);

  useEffect(() => {
    const cid = searchParams.get("course");
    if (cid) setForm(prev => ({ ...prev, course: cid }));
  }, [searchParams]);

  if (authLoading) return <LoadingPanel />;
  if (!user) return <NeedLogin />;

  const selectedCourse = courses.find(x => x._id === form.course);
  const hasPct = form.percentage !== "" && Number.isFinite(Number(form.percentage));
  const pctVal = Math.max(0, Math.min(100, Number(form.percentage || 0)));
  const eligible = selectedCourse && hasPct && Number(form.percentage) >= selectedCourse.minimumPercentage;

  async function submit(e) {
    e.preventDefault();
    setToast(null);
    setSubmittedApp(null);
    setSubmitting(true);
    try {
      const r = await api.post("/students/apply", form);
      setSubmittedApp(r.data);
      setToast({ type: "success", text: `Application ${r.data.applicationNo} submitted successfully.` });
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Unable to submit application." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <div className="page-title center-title">
        <span className="eyebrow">ONLINE ADMISSIONS</span>
        <h1>Admission application</h1>
        <p>Complete your details below. You can upload supporting documents immediately after submission.</p>
      </div>

      {submittedApp && (
        <section className="panel wide success-banner">
          <div className="success-icon"><CheckCircle2 size={28} /></div>
          <div>
            <h3>Application received!</h3>
            <p>
              Reference number <b>{submittedApp.applicationNo}</b> has been saved to MongoDB.{" "}
              Eligibility status: <b>{submittedApp.eligibility ? "Eligible" : "Below minimum percentage"}</b>.
            </p>
            <div className="actions">
              <Link className="btn" to="/applications">Upload documents & track <ArrowRight size={16} /></Link>
              <button type="button" className="btn secondary" onClick={() => setSubmittedApp(null)}>Submit another</button>
            </div>
          </div>
        </section>
      )}

      <section className="panel wide form-card">
        <form onSubmit={submit}>
          <div className="form-section">
            <div className="form-section-head">
              <span className="step-num">1</span>
              <div><h3>Personal details</h3><p>Pre-filled from your profile when available.</p></div>
            </div>
            <div className="form-grid">
              <label>
                Full name
                <div className="input-icon-wrap">
                  <User size={15} />
                  <input required value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
                </div>
              </label>
              <label>
                Date of birth
                <div className="input-icon-wrap">
                  <Calendar size={15} />
                  <input required type="date" value={form.dateOfBirth} onChange={e => setForm({ ...form, dateOfBirth: e.target.value })} />
                </div>
              </label>
              <label>
                Phone number
                <div className="input-icon-wrap">
                  <Phone size={15} />
                  <input required type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
              </label>
              <label>
                Address
                <div className="input-icon-wrap">
                  <MapPin size={15} />
                  <input required value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                </div>
              </label>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-head">
              <span className="step-num">2</span>
              <div><h3>Academic background & program</h3><p>Live eligibility check runs automatically as you type.</p></div>
            </div>
            <div className="form-grid">
              <label>
                Previous qualification
                <input required placeholder="e.g. 10+2 Science / Diploma" value={form.qualification} onChange={e => setForm({ ...form, qualification: e.target.value })} />
              </label>
              <label>
                Aggregate percentage (%)
                <input
                  required
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  placeholder="0 – 100"
                  value={form.percentage}
                  onChange={e => setForm({ ...form, percentage: e.target.value })}
                />
              </label>
              <label className="full">
                Select course
                <select required value={form.course} onChange={e => setForm({ ...form, course: e.target.value })}>
                  <option value="">Choose a program…</option>
                  {courses.map(c => (
                    <option disabled={!c.availableSeats} value={c._id} key={c._id}>
                      {c.name} ({c.code}) — {c.availableSeats} seats left · min {c.minimumPercentage}%
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className={`elig-meter ${!selectedCourse ? "" : eligible ? "is-ok" : hasPct ? "is-warn" : ""}`}>
              <div className="elig-meter-top">
                <span>
                  {!selectedCourse
                    ? "Select a course to check live eligibility."
                    : !hasPct
                      ? `Required cutoff for ${selectedCourse.code}: ${selectedCourse.minimumPercentage}%`
                      : eligible
                        ? `Eligible for ${selectedCourse.name} (${form.percentage}% ≥ ${selectedCourse.minimumPercentage}% cutoff)`
                        : `Below required cutoff (${form.percentage}% < ${selectedCourse.minimumPercentage}%)`}
                </span>
                {selectedCourse && <b>Cutoff: {selectedCourse.minimumPercentage}%</b>}
              </div>
              {selectedCourse && (
                <div className="meter-track">
                  <div className="meter-fill" style={{ width: `${hasPct ? pctVal : 0}%` }} />
                  <span className="meter-cutoff" style={{ left: `${selectedCourse.minimumPercentage}%` }} title={`Cutoff: ${selectedCourse.minimumPercentage}%`} />
                </div>
              )}
            </div>
          </div>

          <button className="btn btn-sheen full-btn" disabled={submitting || !courses.length}>
            {submitting ? <><span className="spinner-sm" /> Submitting…</> : <>Submit application <Send size={16} /></>}
          </button>
          {!courses.length && (
            <p className="muted center-text">No courses are currently available in the database to apply for.</p>
          )}
        </form>
      </section>
    </>
  );
}

/* ==========================================================================
   PROFILE
   ========================================================================== */
export function Profile({ user, authLoading, onUpdate }) {
  const [form, setForm] = useState({ name: "", phone: "", address: "", dateOfBirth: "" });
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        phone: user.phone || "",
        address: user.address || "",
        dateOfBirth: user.dateOfBirth || ""
      });
    }
  }, [user]);

  if (authLoading) return <LoadingPanel />;
  if (!user) return <NeedLogin />;

  async function save(e) {
    e.preventDefault();
    setToast(null);
    setSaving(true);
    try {
      const r = await api.put("/auth/profile", form);
      onUpdate({ ...user, ...r.data.user });
      setToast({ type: "success", text: "Profile saved to database." });
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not update profile." });
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setToast({ type: "error", text: "New passwords do not match." });
      return;
    }
    setToast(null);
    setSavingPw(true);
    try {
      const r = await api.put("/auth/password", {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      });
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setToast({ type: "success", text: r.data.message || "Password updated." });
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not update password." });
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <section className="panel profile-card">
        <div className="profile-banner">
          <Avatar name={user.name} size="lg" />
          <div>
            <span className="role-badge">{user.role}</span>
            <h1>{user.name}</h1>
            <p>{user.email}</p>
          </div>
        </div>
        <form onSubmit={save} className="profile-form">
          <div className="form-grid">
            <label>
              Full name
              <div className="input-icon-wrap">
                <User size={15} />
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
            </label>
            <label>
              Phone number
              <div className="input-icon-wrap">
                <Phone size={15} />
                <input type="tel" placeholder="Enter phone number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
            </label>
            <label>
              Date of birth
              <div className="input-icon-wrap">
                <Calendar size={15} />
                <input type="date" value={form.dateOfBirth} onChange={e => setForm({ ...form, dateOfBirth: e.target.value })} />
              </div>
            </label>
            <label>
              Address
              <div className="input-icon-wrap">
                <MapPin size={15} />
                <input placeholder="Street, city, postal code" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
              </div>
            </label>
          </div>
          <div className="actions">
            <button className="btn btn-sheen" disabled={saving}>
              {saving ? <><span className="spinner-sm" /> Saving…</> : "Save changes"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel profile-card security-card">
        <form onSubmit={changePassword} className="profile-form">
          <h3 style={{ margin: "0 0 4px", display: "flex", alignItems: "center", gap: 8 }}>
            <Lock size={17} /> Change password
          </h3>
          <p className="muted" style={{ margin: "0 0 18px", fontSize: 13 }}>
            Updating your password automatically signs out all other active devices in MongoDB.
          </p>
          <div className="form-grid">
            <label className="full">
              Current password
              <input required type="password" value={pwForm.currentPassword} onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
            </label>
            <label>
              New password
              <input required type="password" minLength={8} placeholder="8+ characters" value={pwForm.newPassword} onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} />
            </label>
            <label>
              Confirm new password
              <input required type="password" minLength={8} value={pwForm.confirmPassword} onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })} />
            </label>
          </div>
          <div className="actions">
            <button className="btn secondary" disabled={savingPw}>
              {savingPw ? "Updating…" : "Update password"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

/* ==========================================================================
   MY APPLICATIONS
   ========================================================================== */
export function MyApplications({ user, authLoading }) {
  const [rows, setRows] = useState([]);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState(null);
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [deleteDocTarget, setDeleteDocTarget] = useState(null);

  const load = () => {
    setLoading(true);
    api.get("/students/mine")
      .then(r => setRows(r.data))
      .catch(() => setToast({ type: "error", text: "Could not load applications." }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  if (authLoading) return <LoadingPanel />;
  if (!user) return <NeedLogin />;

  async function uploadFiles(id, files) {
    if (!files?.length) return;
    const data = new FormData();
    [...files].forEach(f => data.append("documents", f));
    setUploadingId(id);
    setToast(null);
    try {
      await api.post(`/students/${id}/documents`, data, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setToast({ type: "success", text: "Documents saved securely in MongoDB GridFS." });
      load();
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Upload failed. PDF/JPG/PNG, max 5MB each." });
    } finally {
      setUploadingId(null);
    }
  }

  function receipt(a) {
    const pdf = new jsPDF();
    pdf.setFillColor(15, 92, 77);
    pdf.rect(0, 0, 210, 36, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(18);
    pdf.text("CAMPUSCONNECT ADMISSION RECEIPT", 20, 22);
    pdf.setTextColor(20, 35, 42);
    pdf.setFontSize(11);
    [
      ["Application No.", a.applicationNo],
      ["Student Name", a.fullName],
      ["Program", a.course?.name || "Course unavailable"],
      ["Qualification", a.qualification],
      ["Aggregate Percentage", `${a.percentage}%`],
      ["Eligibility", a.eligibility ? "Eligible" : "Not eligible"],
      ["Status", a.status],
      ["Submitted Date", new Date(a.createdAt).toLocaleDateString()],
      ...(a.adminNote ? [["Admin Note", a.adminNote]] : [])
    ].forEach(([k, v], i) => {
      const lines = pdf.splitTextToSize(`${k}: ${v ?? "-"}`, 170);
      pdf.text(lines, 20, 54 + i * 12);
    });
    pdf.setTextColor(120, 130, 128);
    pdf.setFontSize(9);
    pdf.text("This is a system-generated receipt retrieved from MongoDB.", 20, 185);
    pdf.save(`${a.applicationNo}-receipt.pdf`);
  }

  async function confirmWithdraw() {
    if (!withdrawTarget) return;
    setToast(null);
    try {
      await api.delete(`/students/${withdrawTarget._id}`);
      setToast({ type: "success", text: "Application withdrawn and attached files deleted." });
      load();
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not withdraw application." });
    } finally {
      setWithdrawTarget(null);
    }
  }

  async function confirmDeleteDoc() {
    if (!deleteDocTarget) return;
    setToast(null);
    try {
      await api.delete(`/students/${deleteDocTarget.appId}/documents/${deleteDocTarget.doc._id}`);
      setToast({ type: "success", text: "Document removed from database." });
      load();
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not remove document." });
    } finally {
      setDeleteDocTarget(null);
    }
  }

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <ConfirmModal
        open={Boolean(withdrawTarget)}
        title="Withdraw application?"
        message={`This permanently removes ${withdrawTarget?.applicationNo} and any uploaded documents from MongoDB.`}
        confirmLabel="Withdraw"
        onConfirm={confirmWithdraw}
        onCancel={() => setWithdrawTarget(null)}
      />
      <ConfirmModal
        open={Boolean(deleteDocTarget)}
        title="Remove document?"
        message={`Delete "${deleteDocTarget?.doc?.originalName}" from your application?`}
        confirmLabel="Remove"
        onConfirm={confirmDeleteDoc}
        onCancel={() => setDeleteDocTarget(null)}
      />
      <div className="page-title">
        <span className="eyebrow">APPLICATION CENTRE</span>
        <h1>My applications</h1>
        <p>Track admission progress live, upload supporting documents to MongoDB, and download official receipts.</p>
      </div>

      {loading ? (
        <SkeletonCards count={2} />
      ) : rows.length > 0 ? (
        <div className="stack-list">
          {rows.map((a, idx) => (
            <Reveal delay={idx * 70} key={a._id}>
              <article className="panel application">
                <div className="app-top">
                  <div>
                    <span className="tag">{a.applicationNo}</span>
                    <h3>{a.course?.name || "Course unavailable"}</h3>
                    <p className="app-meta">
                      {a.fullName} · Submitted {new Date(a.createdAt).toLocaleDateString()} · <b>{a.percentage}%</b> ·{" "}
                      <b>{a.eligibility ? "Eligible" : "Below cutoff"}</b>
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>

                <ApplicationProgress status={a.status} />

                {a.adminNote && (
                  <div className="admin-note-box">
                    <ShieldCheck size={15} />
                    <span><b>Admissions note:</b> {a.adminNote}</span>
                  </div>
                )}

                <div className="app-actions-row">
                  <label className="dropzone">
                    <UploadCloud size={18} />
                    <span>
                      {uploadingId === a._id
                        ? "Uploading to database…"
                        : "Upload PDF, JPG, or PNG (max 5MB)"}
                    </span>
                    <input
                      hidden
                      type="file"
                      multiple
                      disabled={uploadingId === a._id}
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={e => { uploadFiles(a._id, e.target.files); e.target.value = ""; }}
                    />
                  </label>
                  <button className="btn secondary" type="button" onClick={() => receipt(a)}>
                    <Download size={15} /> Download receipt
                  </button>
                  {a.status === "Pending" && (
                    <button className="textbtn danger" type="button" onClick={() => setWithdrawTarget(a)}>
                      <Trash2 size={15} /> Withdraw
                    </button>
                  )}
                </div>

                {a.documents.length > 0 && (
                  <div className="doc-list">
                    <h4>Attached documents ({a.documents.length})</h4>
                    {a.documents.map(d => (
                      <div className="doc-item" key={d._id}>
                        <div className="doc-info">
                          <FileText size={15} />
                          <span>{d.originalName}</span>
                          <span className={`verify-pill ${d.verified ? "is-verified" : ""}`}>
                            {d.verified ? "Verified" : "Pending review"}
                          </span>
                          {d.note && <em className="muted">({d.note})</em>}
                        </div>
                        <div className="inline-row">
                          <button
                            className="textbtn"
                            type="button"
                            onClick={() => openProtectedDocument(a._id, d, text => setToast({ type: "error", text }))}
                          >
                            <Download size={14} /> Download
                          </button>
                          {!d.verified && ["Pending", "Under Review"].includes(a.status) && (
                            <button
                              className="textbtn danger"
                              type="button"
                              onClick={() => setDeleteDocTarget({ appId: a._id, doc: d })}
                            >
                              <Trash2 size={14} /> Remove
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="empty-card">
          <div className="empty-icon"><FolderOpen size={26} /></div>
          <h3>No applications yet</h3>
          <p className="muted">Choose a program and submit your first online admission application.</p>
          <Link className="btn btn-sheen" to="/apply">Apply now <ArrowRight size={16} /></Link>
        </div>
      )}
    </>
  );
}

/* ==========================================================================
   NOTICES
   ========================================================================== */
export function Notices({ user }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    setLoading(true);
    api.get("/notices")
      .then(r => setRows(r.data))
      .catch(() => setToast({ type: "error", text: "Could not load notices." }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  async function add(e) {
    e.preventDefault();
    setToast(null);
    try {
      await api.post("/notices", { title, body });
      setTitle("");
      setBody("");
      setToast({ type: "success", text: "Notice published to database." });
      load();
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not publish notice." });
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setToast(null);
    try {
      await api.delete(`/notices/${deleteTarget._id}`);
      setToast({ type: "success", text: "Notice deleted." });
      load();
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not delete notice." });
    } finally {
      setDeleteTarget(null);
    }
  }

  const filtered = rows.filter(n =>
    !search.trim() || [n.title, n.body].some(v => String(v || "").toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete notice?"
        message={`This will permanently remove "${deleteTarget?.title}" from the database.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <div className="page-title">
        <span className="eyebrow">CAMPUS BULLETIN</span>
        <h1>Notices & announcements</h1>
        <p>Official admission deadlines, schedules, and updates published live from MongoDB.</p>
      </div>

      {user?.role === "admin" && (
        <section className="panel composer-card">
          <h3><Plus size={18} /> Publish announcement</h3>
          <form onSubmit={add} className="stack-form">
            <label>Title<input placeholder="Announcement headline" value={title} onChange={e => setTitle(e.target.value)} required /></label>
            <label>Message<textarea placeholder="Write the full announcement details…" value={body} onChange={e => setBody(e.target.value)} required /></label>
            <button className="btn btn-sheen"><Send size={15} /> Publish notice</button>
          </form>
        </section>
      )}

      {rows.length > 0 && (
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input placeholder="Search announcements…" value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button type="button" className="clear-x" onClick={() => setSearch("")}><X size={14} /></button>}
          </div>
        </div>
      )}

      {loading ? (
        <SkeletonCards count={2} />
      ) : filtered.length > 0 ? (
        <div className="timeline">
          {filtered.map((n, idx) => (
            <Reveal delay={idx * 60} key={n._id}>
              <article className="panel notice-card">
                <div className="notice-date-col">
                  <span className="date-day">{new Date(n.createdAt).getDate()}</span>
                  <span className="date-mon">{new Date(n.createdAt).toLocaleString("en", { month: "short" })}</span>
                </div>
                <div className="notice-content">
                  <div className="app-top">
                    <h3>{n.title}</h3>
                    {user?.role === "admin" && (
                      <button className="textbtn danger" type="button" onClick={() => setDeleteTarget(n)}>
                        <Trash2 size={15} /> Delete
                      </button>
                    )}
                  </div>
                  <p>{n.body}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="empty-card">
          <div className="empty-icon"><Bell size={24} /></div>
          <h3>{rows.length ? "No matching notices" : "No notices published yet"}</h3>
          <p className="muted">Important admission updates will appear here as soon as they are published.</p>
        </div>
      )}
    </>
  );
}

/* ==========================================================================
   ADMIN DASHBOARD
   ========================================================================== */
const emptyCourse = {
  name: "",
  code: "",
  description: "",
  eligibility: "",
  minimumPercentage: "",
  totalSeats: ""
};

export function Admin({ user, authLoading }) {
  const [tab, setTab] = useState("applications");
  const [stats, setStats] = useState({});
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [courses, setCourses] = useState([]);
  const [course, setCourse] = useState(emptyCourse);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [notes, setNotes] = useState({});
  const [draftStatuses, setDraftStatuses] = useState({});
  const [savingAppId, setSavingAppId] = useState(null);
  const [toast, setToast] = useState(null);
  const [deleteCourseTarget, setDeleteCourseTarget] = useState(null);

  const load = () => {
    Promise.all([
      api.get("/admin/stats"),
      api.get("/admin/applications", { params: { q, status } }),
      api.get("/courses")
    ]).then(([s, a, c]) => {
      setStats(s.data);
      setRows(a.data);
      setCourses(c.data);
      const nextNotes = {};
      const nextStatuses = {};
      a.data.forEach(item => {
        nextNotes[item._id] = item.adminNote || "";
        nextStatuses[item._id] = item.status;
      });
      setNotes(nextNotes);
      setDraftStatuses(nextStatuses);
    }).catch(err => {
      setToast({ type: "error", text: err.response?.data?.message || "Could not load admin data." });
    });
  };

  useEffect(() => {
    if (user?.role === "admin") load();
  }, [user, q, status]);

  if (authLoading) return <LoadingPanel />;
  if (!user) return <NeedLogin />;
  if (user.role !== "admin") {
    return (
      <section className="panel narrow center-panel">
        <div className="empty-icon"><ShieldCheck size={26} /></div>
        <h2>Access denied</h2>
        <p className="muted">Administrator privileges are required to view this dashboard.</p>
      </section>
    );
  }

  async function updateStatus(id, nextStatus, noteOverride) {
    setToast(null);
    setSavingAppId(id);
    try {
      const payload = { status: nextStatus };
      if (noteOverride !== undefined) payload.adminNote = noteOverride;
      await api.patch(`/admin/applications/${id}`, payload);
      setToast({ type: "success", text: "Application saved to database." });
      load();
    } catch (e) {
      setToast({ type: "error", text: e.response?.data?.message || "Update failed" });
    } finally {
      setSavingAppId(null);
    }
  }

  async function saveCourse(e) {
    e.preventDefault();
    setToast(null);
    const payload = {
      ...course,
      minimumPercentage: Number(course.minimumPercentage),
      totalSeats: Number(course.totalSeats)
    };
    try {
      if (editingCourseId) {
        await api.put(`/courses/${editingCourseId}`, payload);
        setToast({ type: "success", text: "Course updated." });
      } else {
        await api.post("/courses", payload);
        setToast({ type: "success", text: "Course created in database." });
      }
      setCourse(emptyCourse);
      setEditingCourseId(null);
      load();
    } catch (e) {
      setToast({ type: "error", text: e.response?.data?.message || "Could not save course" });
    }
  }

  function startEditCourse(c) {
    setTab("courses");
    setEditingCourseId(c._id);
    setCourse({
      name: c.name || "",
      code: c.code || "",
      description: c.description || "",
      eligibility: c.eligibility || "",
      minimumPercentage: c.minimumPercentage ?? "",
      totalSeats: c.totalSeats ?? ""
    });
  }

  async function confirmDeleteCourse() {
    if (!deleteCourseTarget) return;
    setToast(null);
    try {
      await api.delete(`/courses/${deleteCourseTarget._id}`);
      if (editingCourseId === deleteCourseTarget._id) {
        setEditingCourseId(null);
        setCourse(emptyCourse);
      }
      setToast({ type: "success", text: "Course deleted." });
      load();
    } catch (e) {
      setToast({ type: "error", text: e.response?.data?.message || "Could not delete course" });
    } finally {
      setDeleteCourseTarget(null);
    }
  }

  async function verify(a, d, verified) {
    setToast(null);
    try {
      await api.patch(`/admin/applications/${a._id}/documents/${d._id}`, { verified });
      setToast({ type: "success", text: verified ? "Document verified." : "Verification removed." });
      load();
    } catch (e) {
      setToast({ type: "error", text: e.response?.data?.message || "Document update failed" });
    }
  }

  const appsWithDocs = rows.filter(a => a.documents.length > 0);
  const totalSeats = courses.reduce((s, c) => s + Number(c.totalSeats || 0), 0);
  const openSeats = courses.reduce((s, c) => s + Number(c.availableSeats || 0), 0);
  const fillPct = totalSeats ? Math.round(((totalSeats - openSeats) / totalSeats) * 100) : 0;

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <ConfirmModal
        open={Boolean(deleteCourseTarget)}
        title="Delete course?"
        message={`This will permanently remove "${deleteCourseTarget?.name}" (${deleteCourseTarget?.code}) from MongoDB.`}
        onConfirm={confirmDeleteCourse}
        onCancel={() => setDeleteCourseTarget(null)}
      />

      <div className="admin-head">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Admissions command center</h1>
          <p className="muted">Manage applications, verify GridFS documents, and configure programs directly in MongoDB.</p>
        </div>
        <div className="occupancy-card">
          <div className="occupancy-top">
            <span>Seat occupancy</span>
            <b>{fillPct}%</b>
          </div>
          <div className="seatbar"><span style={{ width: `${fillPct}%` }} /></div>
          <small>{totalSeats - openSeats} allocated · {openSeats} open</small>
        </div>
      </div>

      <div className="stats-kpi">
        {[
          ["Students", stats.students, Users, "emerald"],
          ["Applications", stats.total, FileText, "slate"],
          ["Pending", stats.pending, Bell, "amber"],
          ["Approved", stats.approved, CheckCircle2, "green"],
          ["Rejected", stats.rejected, X, "red"],
          ["Courses", stats.courses, BookOpen, "gold"]
        ].map(([label, val, Icon, tone]) => (
          <article className={`kpi-card tone-${tone}`} key={label}>
            <div className="kpi-icon"><Icon size={18} /></div>
            <div>
              <b><AnimatedNumber value={val} /></b>
              <span>{label}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="tab-bar" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "applications"} className={tab === "applications" ? "active" : ""} onClick={() => setTab("applications")}>
          <FileText size={15} /> Applications <em>{rows.length}</em>
        </button>
        <button type="button" role="tab" aria-selected={tab === "courses"} className={tab === "courses" ? "active" : ""} onClick={() => setTab("courses")}>
          <BookOpen size={15} /> Courses <em>{courses.length}</em>
        </button>
        <button type="button" role="tab" aria-selected={tab === "documents"} className={tab === "documents" ? "active" : ""} onClick={() => setTab("documents")}>
          <FileCheck size={15} /> Documents <em>{appsWithDocs.reduce((n, a) => n + a.documents.length, 0)}</em>
        </button>
        <button type="button" role="tab" aria-selected={tab === "inquiries"} className={tab === "inquiries" ? "active" : ""} onClick={() => setTab("inquiries")}>
          <MessageSquare size={15} /> Inquiries <em>{stats.openInquiries || 0}</em>
        </button>
        <button type="button" role="tab" aria-selected={tab === "users"} className={tab === "users" ? "active" : ""} onClick={() => setTab("users")}>
          <Users size={15} /> Users
        </button>
        <button type="button" role="tab" aria-selected={tab === "college"} className={tab === "college" ? "active" : ""} onClick={() => setTab("college")}>
          <Building2 size={15} /> College Info
        </button>
      </div>

      {tab === "applications" && (
        <section className="panel fade-in-panel">
          <div className="section-head tight">
            <h2>Student applications</h2>
            <div className="inline-row">
              <span className="muted">{rows.length} records</span>
              <button
                type="button"
                className="btn secondary sm"
                onClick={async () => {
                  try {
                    const res = await api.get("/admin/applications/export", { params: { q, status }, responseType: "blob" });
                    const url = URL.createObjectURL(res.data);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = `applications-${new Date().toISOString().slice(0, 10)}.csv`;
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                    setToast({ type: "success", text: "CSV exported." });
                  } catch {
                    setToast({ type: "error", text: "Could not export CSV." });
                  }
                }}
              >
                <FileSpreadsheet size={14} /> Export CSV
              </button>
            </div>
          </div>
          <div className="filters">
            <label>
              <Search size={16} />
              <input placeholder="Search name, ID, email or course" value={q} onChange={e => setQ(e.target.value)} />
            </label>
            <select value={status} onChange={e => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {["Pending", "Under Review", "Approved", "Rejected"].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Application</th>
                  <th>Student</th>
                  <th>Course</th>
                  <th>%</th>
                  <th>Eligibility</th>
                  <th>Status</th>
                  <th>Action & note</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(a => (
                  <tr key={a._id}>
                    <td><span className="tag">{a.applicationNo}</span></td>
                    <td>
                      <div className="cell-user">
                        <Avatar name={a.fullName} size="sm" />
                        <div>
                          <b>{a.fullName}</b>
                          <small>{a.user?.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>{a.course?.name || "Deleted course"}</td>
                    <td><b>{a.percentage}%</b></td>
                    <td>
                      <span className={`verify-pill ${a.eligibility ? "is-verified" : "is-warn"}`}>
                        {a.eligibility ? "Eligible" : "Below cutoff"}
                      </span>
                    </td>
                    <td><StatusBadge status={a.status} /></td>
                    <td>
                      <div className="inline-row">
                        <select
                          value={draftStatuses[a._id] ?? a.status}
                          onChange={e => setDraftStatuses(prev => ({ ...prev, [a._id]: e.target.value }))}
                        >
                          {["Pending", "Under Review", "Approved", "Rejected"].map(s => <option key={s}>{s}</option>)}
                        </select>
                        <input
                          className="note-input"
                          placeholder="Admin note"
                          value={notes[a._id] ?? ""}
                          onChange={e => setNotes(prev => ({ ...prev, [a._id]: e.target.value }))}
                        />
                        <button
                          className="btn secondary sm"
                          type="button"
                          disabled={savingAppId === a._id}
                          onClick={() => updateStatus(a._id, draftStatuses[a._id] ?? a.status, notes[a._id] ?? "")}
                        >
                          {savingAppId === a._id ? "Saving…" : "Save"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!rows.length && (
                  <tr><td colSpan={7} className="muted center-text">No matching applications.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "courses" && (
        <section className="panel fade-in-panel">
          <div className="section-head tight">
            <h2>{editingCourseId ? "Edit course" : "Add new course"}</h2>
            {editingCourseId && (
              <button className="textbtn" type="button" onClick={() => { setEditingCourseId(null); setCourse(emptyCourse); }}>
                <X size={15} /> Cancel edit
              </button>
            )}
          </div>
          <form className="form-grid" onSubmit={saveCourse}>
            <label>Course name<input required placeholder="e.g. B.Tech Computer Science" value={course.name} onChange={e => setCourse({ ...course, name: e.target.value })} /></label>
            <label>Course code<input required placeholder="e.g. CSE" value={course.code} onChange={e => setCourse({ ...course, code: e.target.value })} /></label>
            <label>Description<input required placeholder="Brief program summary" value={course.description} onChange={e => setCourse({ ...course, description: e.target.value })} /></label>
            <label>Eligibility<input required placeholder="e.g. 10+2 with Mathematics" value={course.eligibility} onChange={e => setCourse({ ...course, eligibility: e.target.value })} /></label>
            <label>
              Minimum %
              <input required type="number" min="0" max="100" step="any" placeholder="0 – 100" value={course.minimumPercentage} onChange={e => setCourse({ ...course, minimumPercentage: e.target.value })} />
            </label>
            <label>
              Total seats
              <input required type="number" min="0" step="1" placeholder="Enter seat count" value={course.totalSeats} onChange={e => setCourse({ ...course, totalSeats: e.target.value })} />
            </label>
            <button className="btn btn-sheen full">{editingCourseId ? "Update course" : "Add course"}</button>
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Course</th><th>Code</th><th>Min %</th><th>Availability</th><th>Action</th></tr>
              </thead>
              <tbody>
                {courses.map(c => {
                  const pct = c.totalSeats ? Math.min(100, (c.availableSeats / c.totalSeats) * 100) : 0;
                  return (
                    <tr key={c._id}>
                      <td><b>{c.name}</b><small>{c.eligibility}</small></td>
                      <td><span className="tag">{c.code}</span></td>
                      <td>{c.minimumPercentage}%</td>
                      <td>
                        <div className="tbl-seat">
                          <span>{c.availableSeats}/{c.totalSeats}</span>
                          <div className="seatbar compact"><span style={{ width: `${pct}%` }} /></div>
                        </div>
                      </td>
                      <td>
                        <div className="inline-row">
                          <button className="textbtn" type="button" onClick={() => startEditCourse(c)}>
                            <Pencil size={14} /> Edit
                          </button>
                          <button className="textbtn danger" type="button" onClick={() => setDeleteCourseTarget(c)}>
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!courses.length && (
                  <tr><td colSpan={5} className="muted center-text">No courses added yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "documents" && (
        <section className="panel fade-in-panel">
          <div className="section-head tight">
            <h2>Uploaded documents</h2>
            <span className="muted">Stored in MongoDB GridFS</span>
          </div>
          {appsWithDocs.length > 0 ? (
            <div className="stack-list">
              {appsWithDocs.map(a => (
                <div className="doc-group" key={a._id}>
                  <div className="doc-group-head">
                    <span className="tag">{a.applicationNo}</span>
                    <b>{a.fullName}</b>
                    <span className="muted">{a.course?.name || "Deleted course"}</span>
                  </div>
                  {a.documents.map(d => (
                    <div className="doc-item" key={d._id}>
                      <div className="doc-info">
                        <FileText size={15} />
                        <span>{d.originalName}</span>
                        <span className={`verify-pill ${d.verified ? "is-verified" : ""}`}>
                          {d.verified ? "Verified" : "Unverified"}
                        </span>
                      </div>
                      <div className="inline-row">
                        <button
                          className="textbtn"
                          type="button"
                          onClick={() => openProtectedDocument(a._id, d, text => setToast({ type: "error", text }))}
                        >
                          <Download size={14} /> Download
                        </button>
                        <button
                          className={`btn sm ${d.verified ? "secondary" : ""}`}
                          type="button"
                          onClick={() => verify(a, d, !d.verified)}
                        >
                          {d.verified ? "Undo" : "Verify"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-card flat">
              <div className="empty-icon"><FileCheck size={24} /></div>
              <h3>No documents uploaded yet</h3>
              <p className="muted">Files uploaded by applicants will appear here for review and verification.</p>
            </div>
          )}
        </section>
      )}

      {tab === "inquiries" && <AdminInquiriesTab setToast={setToast} onChanged={load} />}
      {tab === "users" && <AdminUsersTab currentUser={user} setToast={setToast} onChanged={load} />}
      {tab === "college" && <AdminCollegeTab setToast={setToast} />}
    </>
  );
}
