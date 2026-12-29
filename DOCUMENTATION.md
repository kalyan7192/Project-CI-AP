# Project Documentation
## CampusConnect — College Information & Admission Portal (MERN Stack)

### 1. Problem Definition
Traditional college admission workflows rely on paper forms, manual filing, phone-based enquiries, and disconnected spreadsheets. CampusConnect centralizes institution information, academic program discovery, online applications, document verification, helpdesk inquiries, and administrative reporting in a single web application backed exclusively by MongoDB Atlas.

### 2. Objectives
- Present live college information, accreditation, contact details, admission windows, and FAQs.
- Provide secure student registration, profile management, and password change backed by MongoDB sessions (`HttpOnly` cookies).
- Enable real-time eligibility checking and online admission applications.
- Store uploaded PDF/JPG/PNG supporting documents inside MongoDB GridFS (not on local disk).
- Let students track status, remove unverified files, withdraw `Pending` applications, submit inquiries, and download PDF receipts.
- Equip administrators with KPI analytics, search/filter, CSV exports, document verification, course/seat CRUD, notice publishing, user management, and inquiry replies.

### 3. Architecture & Data Flow
`React (Vite) ──[HttpOnly Cookie /api proxy]──▶ Express REST API ──▶ Mongoose ODM / GridFS ──▶ MongoDB Atlas`

- **No `localStorage` or `sessionStorage`:** Authentication uses opaque random tokens hashed (SHA-256) in the MongoDB `sessions` collection with an automatic TTL expiry index.
- **No default/seed data in code:** Every course, notice, FAQ, inquiry, and institution detail is created, edited, and retrieved strictly from MongoDB.
- **Document storage:** Uploaded files are streamed directly into MongoDB GridFS (`documents.files` / `documents.chunks`) and served only to the owning student or an admin.

### 4. Database Collections
- **`users`**: `name`, `email`, `password` (bcrypt hash), `phone`, `address`, `dateOfBirth`, `role` (`student` | `admin`).
- **`sessions`**: `tokenHash`, `user` (ref `User`), `expiresAt` (TTL index).
- **`courses`**: `name`, `code`, `description`, `eligibility`, `minimumPercentage`, `totalSeats`, `availableSeats`.
- **`applications`**: `user`, `course`, `applicationNo`, applicant details, `percentage`, `eligibility`, `status`, `adminNote`, `documents[]` (`originalName`, `mimeType`, `gridFsId`, `verified`, `note`).
- **`notices`**: `title`, `body`, `published`, `createdBy`.
- **`collegeinfos`**: single configuration document (`name`, `tagline`, `about`, `establishedYear`, `accreditation`, `email`, `phone`, `address`, `website`, `officeHours`, `admissionWindow`).
- **`faqs`**: `question`, `answer`, `category`.
- **`inquiries`**: `user`, `name`, `email`, `subject`, `message`, `status` (`Open` | `Answered` | `Closed`), `reply`, `repliedAt`, `repliedBy`.

### 5. REST API Endpoints
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API & MongoDB connection status |
| POST | `/api/auth/register` | Public | Register student & issue DB session cookie |
| POST | `/api/auth/login` | Public | Login & issue DB session cookie |
| POST | `/api/auth/logout` | Authenticated | Delete session from MongoDB & clear cookie |
| GET | `/api/auth/me` | Authenticated | Fetch active user from DB session |
| PUT | `/api/auth/profile` | Authenticated | Update user profile |
| PUT | `/api/auth/password` | Authenticated | Change password & revoke other sessions |
| GET | `/api/college` | Public | Get institution information |
| PUT | `/api/college` | Admin | Upsert institution information |
| GET | `/api/faqs` | Public | List FAQs |
| POST / DELETE | `/api/faqs`, `/api/faqs/:id` | Admin | Create / delete FAQ |
| POST | `/api/inquiries` | Public | Submit admission inquiry |
| GET | `/api/inquiries/mine` | Authenticated | View student's inquiries & replies |
| GET | `/api/courses` | Public | List programs |
| POST / PUT / DELETE | `/api/courses`, `/api/courses/:id` | Admin | Course & seat management |
| POST | `/api/students/apply` | Authenticated | Submit application with eligibility check |
| GET | `/api/students/mine` | Authenticated | List current student's applications |
| DELETE | `/api/students/:id` | Authenticated | Withdraw `Pending` application & delete GridFS files |
| POST | `/api/students/:id/documents` | Authenticated | Upload documents to GridFS |
| GET | `/api/students/:id/documents/:docId/file` | Owner / Admin | Stream document from GridFS |
| DELETE | `/api/students/:id/documents/:docId` | Authenticated | Remove unverified document from GridFS |
| GET | `/api/notices` | Public | List published notices |
| POST / DELETE | `/api/notices`, `/api/notices/:id` | Admin | Publish / delete notice |
| GET | `/api/admin/stats` | Admin | Dashboard KPI counts |
| GET | `/api/admin/applications` | Admin | Search & filter applications |
| GET | `/api/admin/applications/export` | Admin | Export filtered applications as CSV |
| PATCH | `/api/admin/applications/:id` | Admin | Update status (atomic seat adjustment) & note |
| PATCH | `/api/admin/applications/:id/documents/:docId` | Admin | Verify / unverify document |
| GET | `/api/admin/users` | Admin | List registered users & application counts |
| PATCH | `/api/admin/users/:id/role` | Admin | Toggle another user's role (blocks self-change) |
| GET / PATCH / DELETE | `/api/admin/inquiries`, `/api/admin/inquiries/:id` | Admin | Manage & reply to inquiries |

### 6. Security & Production Notes
- Secrets live strictly in `backend/.env` (ignored by `.gitignore`); commit only `backend/.env.example`.
- CSV exports sanitize formula-injection prefixes (`=`, `+`, `-`, `@`).
- File uploads validate both MIME type and extension with a 5 MB limit per file.
- For production deployment, add HTTPS (`NODE_ENV=production` enables `Secure` cookies), rate limiting, CSRF protection, email verification, antivirus scanning, and audit logging.
