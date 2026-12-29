# CampusConnect — College Information & Admission Portal (MERN)

A full-stack college information, admissions, and administration portal built with MongoDB Atlas, Express, React (Vite), and Node.js. All data, sessions, and uploaded documents are stored and retrieved strictly from MongoDB—with zero `localStorage` and zero hardcoded default/seed records.

## Features
- **Authentication & Security:** Student registration/login, MongoDB-backed `HttpOnly` cookie sessions (`sessions` collection with TTL expiry), instant server-side logout, profile editing, and password change (automatically revokes other active sessions).
- **College Information & Helpdesk (`/about`):** Dynamic institution overview, accreditation, admission window, contact directory, searchable FAQ accordion, and public/student admission inquiry submission with reply tracking.
- **Programs & Eligibility (`/courses`, `/apply`):** Searchable program catalog with availability filters and live seat bars; two-step admission form with a real-time percentage vs. cutoff eligibility meter.
- **Applications & Documents (`/applications`):** 3-stage progress stepper, PDF/JPG/PNG uploads stored directly in **MongoDB GridFS**, authenticated downloads, unverified document removal, `Pending` application withdrawal, and downloadable PDF receipts (`jsPDF`).
- **Notices (`/notices`):** Searchable date-badge announcement timeline with admin publish/delete controls.
- **Admin Command Center (`/admin`):** Tabbed dashboard (`Applications`, `Courses`, `Documents`, `Inquiries`, `Users`, `College Info`) with live KPI counters, seat occupancy gauge, search/filter, status & admin-note updates, **CSV export** (formula-injection safe), GridFS document verification, course CRUD with accurate seat recalculation, inquiry replies, user directory & role management, and institution/FAQ editing.

## Project Structure
```text
College Information & Admission Portal/
├── backend/
│   ├── middleware/auth.js        # MongoDB session cookie & adminOnly guards
│   ├── models/                   # User, Session, Course, Application, Notice, CollegeInfo, Faq, Inquiry
│   ├── routes/                   # auth, students (GridFS), courses, admin (CSV/users/inquiries), notices, college
│   ├── server.js                 # Express API entrypoint & error handling
│   ├── .env.example              # Safe environment variable template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/               # Bundled campus imagery
│   │   ├── components/ui.jsx     # Reveal, AnimatedNumber, Toast, ConfirmModal, Progress, StatusBadge, Avatar
│   │   ├── pages/
│   │   │   ├── PortalPages.jsx   # Home, Auth, Courses, Apply, Profile, MyApplications, Notices, Admin
│   │   │   ├── CollegeInfo.jsx   # College Info, FAQs & Helpdesk page
│   │   │   └── AdminExtras.jsx   # Inquiries, Users & College Info admin tabs
│   │   ├── api.js                # Axios client (withCredentials: true, no localStorage)
│   │   ├── App.jsx               # Navigation, routes, footer & live DB status
│   │   ├── main.jsx
│   │   └── style.css             # Responsive design system & animations
│   ├── index.html
│   ├── vite.config.js            # Dev proxy (/api -> localhost:5001)
│   └── package.json
├── .gitignore                    # Blocks .env, *.env, node_modules, dist, OS clutter
├── DOCUMENTATION.md
└── README.md
```

## Setup
1. **Requirements:** Node.js 18+ and a MongoDB Atlas cluster (or local MongoDB).
2. **Environment variables:** Copy `backend/.env.example` to `backend/.env` and fill in your `MONGO_URI`:
   ```env
   PORT=5001
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/college_admission?retryWrites=true&w=majority
   CLIENT_URL=http://localhost:5173
   SESSION_TTL_DAYS=7
   ```
   *(Port `5001` avoids conflicts with macOS AirPlay Receiver on port `5000`.)*
3. **Start the backend:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```
4. **Start the frontend (in a second terminal):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
5. Open `http://localhost:5173`. Check `GET /api/health` (or the footer indicator) to confirm MongoDB is connected.

## Creating the First Admin
Register a normal account from `/auth`. Then in MongoDB Atlas (or `mongosh`), promote that user:
```js
db.users.updateOne({ email: "your-admin-email@example.com" }, { $set: { role: "admin" } })
```
Sign out and sign back in to access `/admin`. You can then populate **College Info**, **FAQs**, **Courses**, and **Notices** directly from the UI.

## Git Security Checklist
- **Never commit** `backend/.env` or any `*.env` credentials file (all ignored by `.gitignore`).
- Before committing, verify `git status` shows only source files, `package.json`, `package-lock.json`, `.env.example`, `.gitignore`, and docs.
- This is an educational starter—add HTTPS, rate limiting, CSRF protection, email verification, audit logs, and malware scanning before production deployment.
