# JobSphere — Full-Stack Job Portal Web Application

JobSphere is a commercial-grade, full-stack recruitment and talent discovery platform. Built with **React.js**, **Python Flask**, and **MySQL**, it provides an intuitive, responsive interface alongside secure, role-based backend operations for **Job Seekers**, **Employers**, and **Platform Administrators**.

---

## 🌟 Key Highlights & Features

- **End-to-End Real Persistence**: Every feature, application, bookmark, profile update, and status change connects directly to a relational MySQL database.
- **Role-Based Access Control (RBAC)**: Secure JWT authentication with strict authorization separating Job Seekers, Employers, and Admins.
- **Real-Time Hiring Pipeline**: Employers can advance applicants through `Pending` → `Shortlisted` → `Interview` → `Accepted` / `Rejected`, triggering real-time in-app notifications for candidates.
- **Duplicate Application Prevention**: MySQL unique constraints and backend validation prevent duplicate applications to the same job.
- **Resume & Logo Document Management**: Secure upload, validation, and retrieval of PDF/DOC resumes and company logos.
- **Dynamic Search & Multi-Filters**: Filter jobs simultaneously by keyword, location, category, job type, experience level, remote eligibility, and minimum salary, with custom sorting.

---

## 🛠️ Technology Stack

| Layer | Technologies & Tools |
| :--- | :--- |
| **Frontend** | React 18, React Router v6, Context API, Axios, Lucide React, Modern CSS3 |
| **Backend** | Python 3, Flask 3, Werkzeug (Password Hashing), PyJWT, Flask-CORS, Python-Dotenv |
| **Database** | MySQL / MariaDB (Relational tables, foreign keys, cascade deletes, indexing) |
| **Client Database Driver** | PyMySQL (Pure Python, high performance, cross-platform) |

---

## 👥 User Roles & Capabilities

### 1. 🧑‍💼 Job Seeker
- **Authentication**: Registration and login with hashed passwords.
- **Profile & Resume**: Edit headline, bio, experience, skills, education, portfolio links, and upload/replace resume document (PDF, DOC, DOCX).
- **Search & Filter**: Keyword search across title, company, description; filter by category, job type, experience level, remote work, and salary.
- **Job Details & Application**: View comprehensive requirements, company overview, apply with custom cover letters and resume selection.
- **Duplicate Prevention**: System actively prevents submitting more than one application per job.
- **Application Tracking**: Track application lifecycle (`Pending`, `Shortlisted`, `Interview`, `Accepted`, `Rejected`) and withdraw applications where appropriate.
- **Saved Jobs**: Bookmark jobs to a dedicated wishlist.
- **Notifications**: Receive instant alerts when application status changes.

### 2. 🏢 Employer
- **Company Branding**: Manage company profile, description, website, size, industry, location, and upload high-res company logo.
- **Job Postings**: Create, edit, and delete job postings with title, salary range, deadlines, requirements, and responsibilities.
- **Listing Status**: Close positions when filled or re-open active listings.
- **Applicant Screening**: Review candidate profiles, download attached resumes, read cover letters, and log private employer hiring notes.
- **Status Pipeline**: Move candidates through `Pending` → `Shortlisted` → `Interview` → `Accepted` → `Rejected`.
- **Recruitment Analytics**: Live dashboard showing total postings, active jobs, candidate count, and shortlisted totals.

### 3. 🛡️ Administrator
- **Platform Analytics**: Total users, total employers, total job seekers, active listings, pending moderations, and total applications.
- **User Management**: Search and filter all registered users, toggle active/inactive account status, or delete accounts.
- **Job Moderation**: Review all platform job postings, approve or reject listings, toggle featured status for homepage showcase, and remove fraudulent posts.
- **Application Oversight**: View complete audit records of every candidate application across the entire platform.

---

## 📁 Project Structure

```
Job_Portal_Web_Application/
├── backend/
│   ├── app.py                     # Flask application entry point & CORS configuration
│   ├── config.py                  # Environment config & upload limits
│   ├── requirements.txt           # Python backend dependencies
│   ├── test_api.py                # Unit and endpoint test suite
│   ├── test_e2e.py                # Complete 10-workflow end-to-end test suite
│   ├── middleware/
│   │   └── auth.py                # JWT authentication & role-based route decorators
│   ├── models/
│   │   └── db.py                  # PyMySQL connection pool & serialization helpers
│   ├── routes/
│   │   ├── auth_routes.py         # Register, Login, Me, Logout endpoints
│   │   ├── job_routes.py          # Public & authenticated job search, filter, details
│   │   ├── seeker_routes.py       # Candidate profile, applications, saved jobs, resumes
│   │   ├── employer_routes.py     # Job posting CRUD, applicant management, logo upload
│   │   ├── admin_routes.py        # Admin platform stats, user & job moderation
│   │   └── notification_routes.py # In-app notification center
│   └── uploads/
│       ├── resumes/               # Stored candidate resume files
│       └── logos/                 # Stored company logo images
├── database/
│   ├── schema.sql                 # MySQL schema with foreign keys and indexes
│   └── seed.sql                   # Realistic sample seed data with pre-hashed credentials
├── frontend/
│   ├── src/
│   │   ├── components/            # Navbar, Footer, JobCard, ProtectedRoute
│   │   ├── context/               # AuthContext (global state & persistence)
│   │   ├── pages/                 # All 19 required application pages
│   │   ├── services/              # Axios API service clients
│   │   ├── App.jsx                # Router & protected route declarations
│   │   ├── index.css              # Custom CSS design system & typography
│   │   └── main.jsx               # React entry point
│   ├── package.json
│   └── vite.config.js
├── .env.example                   # Environment configuration template
├── PROJECT_SETUP.md               # Initial setup manifest
└── README.md                      # Project documentation
```

---

## 🚀 Quick Start Guide

### 1. Database Setup (MySQL)
Ensure your MySQL / MariaDB server (e.g. XAMPP, standalone MySQL) is running on port `3306`.

Run the schema and seed scripts to initialize the database:
```bash
# Execute schema to create tables
mysql -h 127.0.0.1 -u root jobsphere < database/schema.sql

# Execute seed to insert sample data
mysql -h 127.0.0.1 -u root jobsphere < database/seed.sql
```
*(Alternatively, you can run `python -c "..."` with PyMySQL or import them via phpMyAdmin).*

### 2. Backend Setup (Flask)
```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Start the Flask API server (runs on http://127.0.0.1:5000)
python app.py
```

### 3. Frontend Setup (React.js)
```bash
cd frontend

# Install Node dependencies
npm install

# Start the Vite development server (runs on http://localhost:5173)
npm run dev
```

---

## 🔑 Demo Test Accounts

The platform includes pre-seeded demo accounts for each role (with 1-click fill buttons available on the Login screen):

| Role | Email Address | Password | Name / Organization |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@jobsphere.com` | `JobSphere#Admin2026!` | Rohit Shah (Master Admin) |
| **Employer** | `employer@techcorp.com` | `TechCorp#Hiring2026!` | Sarah Khan (TechCorp Global) |
| **Employer** | `hiring@innovatelabs.io` | `TechCorp#Hiring2026!` | Marcus Sterling (InnovateLabs AI) |
| **Job Seeker** | `shruti.rajput@example.com` | `JobSeeker#Talent2026!` | Shruti Rajput (Senior Full-Stack Developer) |
| **Job Seeker** | `sarah.connor@example.com` | `JobSeeker#Talent2026!` | Sarah Connor (UI/UX Product Designer) |
| **Job Seeker** | `david.kim@example.com` | `JobSeeker#Talent2026!` | David Kim (ML Engineer & Data Scientist) |

---

## 🧪 Automated Testing

JobSphere includes automated test suites verifying all backend endpoints and full end-to-end user workflows:

```bash
cd backend

# Run API endpoint unit test suite
python test_api.py

# Run complete 10-workflow end-to-end test suite
python test_e2e.py
```

**Workflows verified by `test_e2e.py`:**
1. Registration of new Job Seeker in MySQL
2. Secure Login and JWT session creation
3. Search and multi-criteria job filtering
4. Job application submission with cover letter & duplicate prevention check
5. Candidate dashboard application status verification
6. Employer registration and login with company profile
7. Employer posting a new job listing
8. Candidate applying to newly posted job and employer receiving applicant record
9. Employer updating applicant status from `Pending` → `Shortlisted` → `Interview` with candidate notification dispatch
10. Admin moderation, platform analytics review, and job feature promotion
