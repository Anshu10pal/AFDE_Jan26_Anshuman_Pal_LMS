# 📖 Library Management System (LMS)

**Batch:** AFDE Jan 2026 &nbsp;|&nbsp; **Participant:** Anshuman Pal &nbsp;|&nbsp; **Project Code:** LMS
**GitHub:** [github.com/Anshu10pal](https://github.com/Anshu10pal) &nbsp;|&nbsp; **Repo:** `AFDE_Jan26_Anshuman_Pal_LMS`

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Business Problem Statement](#2-business-problem-statement)
3. [Features](#3-features)
4. [Tech Stack](#4-tech-stack)
5. [System Architecture](#5-system-architecture)
6. [Database Schema](#6-database-schema)
7. [API Endpoints](#7-api-endpoints)
8. [Setup Instructions](#8-setup-instructions)
9. [Default Credentials](#9-default-credentials)
10. [Project Structure](#10-project-structure)
11. [Screenshots](#11-screenshots)
12. [Evaluation Criteria Coverage](#12-evaluation-criteria-coverage)

---

## 1. Project Overview

The **Library Management System (LMS)** is a full-stack web application that digitizes and centralizes library operations for schools, colleges, and organizations. It replaces manual tracking with a modern, role-based platform that manages books, borrowers, and transactions in real time.

The system is built using **React** on the frontend, **FastAPI** on the backend, and **MySQL** as the database — following industry-standard REST API design and layered architecture principles. It is designed to be scalable, supporting future enhancements such as data engineering pipelines, AI-powered search, and analytics dashboards.

---

## 2. Business Problem Statement

Libraries traditionally manage books and borrower records manually using notebooks or spreadsheets. This leads to:

- Difficulty tracking which books are available or borrowed
- No centralized borrower management
- No borrowing history or return tracking
- Inefficient or non-existent search
- No visibility into who has borrowed how many books
- No enforcement of borrowing limits

The LMS solves all of these by providing a centralized, real-time web-based platform accessible to both librarians and borrowers.

---

## 3. Features

### Admin / Librarian
- Secure login via email or LMSM ID (format: `LMSM0A1`)
- Full **Book Management** — Add, Edit, Delete, View all 500+ books
- Full **Borrower Management** — Add, Edit, Delete borrowers with auto-generated LMSB IDs
- View all **Transactions** across all borrowers with borrow/return timestamps
- **Admin Dashboard** with:
  - Total books, available books, borrowed books, total borrowers, total transactions
  - Books by Category — Pie chart
  - Availability overview — Pie chart
  - **Borrower Capacity Report** — Bar chart showing how many books each borrower currently holds (max 5)
  - Recent transactions table

### Borrower / User
- Secure login via email or LMSB ID (format: `LMS0001`)
- **Borrower Dashboard** with:
  - Library-wide available and borrowed book counts
  - Personal currently borrowed count and capacity meter
- **Browse Books** — View all books, click any available book to borrow instantly
- **Borrow / Return** — With full date and time capture for both actions
- **Search** — Keyword search across title, author, and category with:
  - Filter by Category
  - Filter by Author
  - Filter by Status (available / borrowed)
  - Sort by Title, Author, Category, Status
- View own transaction history

### System-wide
- **Role-based access control** — Admin sees all data; borrowers see only their own
- **Borrow limit enforcement** — Max 5 books per borrower at a time; friendly error message on hitting the limit: *"Book Capacity Full !! Finish reading atleast one before pretending you'll read 6"*
- **Auto-generated unique IDs** — LMSB IDs (`LMS0001`) for borrowers, LMSM IDs (`LMSM0A1`) for admins
- **JWT authentication** — 60-minute token with auto-redirect to login on expiry
- **Axios interceptor** — Automatically clears expired tokens and redirects to login
- **Swagger UI** — Auto-generated API docs at `/docs`

---

## 4. Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Routing | React Router v6 |
| State Management | React Context API (AuthContext) |
| HTTP Client | Axios (with interceptors) |
| Charts | Recharts |
| Notifications | React Toastify |
| Backend | Python 3.12 + FastAPI |
| Server | Uvicorn (ASGI) |
| ORM | SQLAlchemy |
| Database | MySQL 8.x |
| Auth | JWT via python-jose + bcrypt |
| Validation | Pydantic v2 |
| API Docs | Swagger UI (auto at `/docs`) |
| Version Control | Git + GitHub |

### Python Packages

```
fastapi uvicorn sqlalchemy pymysql cryptography python-jose
passlib pydantic[email] python-dotenv python-multipart
bcrypt==4.0.1 email-validator
```

### React Packages

```
axios react-router-dom recharts react-toastify
```

---

## 5. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│  React 18 + Vite (localhost:5173)                               │
│  ┌──────────────┐  ┌─────────────────┐  ┌──────────────────┐   │
│  │ React Frontend│  │  Pages / Views  │  │  Auth Context    │   │
│  │ Vite · Router │  │ Login Dashboard │  │  JWT · Role      │   │
│  │ Recharts·Axios│  │ Books Borrowers │  │  localStorage    │   │
│  └──────────────┘  └─────────────────┘  └──────────────────┘   │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTP / REST + JWT Bearer Token
┌───────────────────────────▼─────────────────────────────────────┐
│                         API LAYER                               │
│  FastAPI + Uvicorn (localhost:8000)                             │
│  ┌──────────────┐  ┌─────────────────┐  ┌──────────────────┐   │
│  │ FastAPI Core  │  │  API Routers    │  │  Auth + Logic    │   │
│  │ CORS · Pydantic│ │ /auth /books    │  │  JWT · bcrypt    │   │
│  │ Swagger /docs │  │ /borrowers      │  │  Role guard      │   │
│  │ Exception hdlr│  │ /transactions   │  │  Borrow limit    │   │
│  └──────────────┘  │ /search /dash   │  │  ID generation   │   │
│                    └─────────────────┘  └──────────────────┘   │
└───────────────────────────┬─────────────────────────────────────┘
                            │ SQLAlchemy ORM
┌───────────────────────────▼─────────────────────────────────────┐
│                        DATA LAYER                               │
│  MySQL 8.x — lms_db                                            │
│  ┌──────────────┐  ┌─────────────────┐  ┌──────────────────┐   │
│  │ SQLAlchemy    │  │  MySQL 8.x      │  │  Seed Data       │   │
│  │ models.py     │  │  books          │  │  500 books       │   │
│  │ Book Borrower │  │  borrowers      │  │  20 borrowers    │   │
│  │ Manager Txn   │  │  managers       │  │  1 admin         │   │
│  └──────────────┘  │  transactions   │  └──────────────────┘   │
│                    └─────────────────┘                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## 6. Database Schema

### books

| Column | Type | Description |
|--------|------|-------------|
| book_id | INT (PK, AI) | Primary key |
| title | VARCHAR(255) | Book title |
| author | VARCHAR(255) | Author name |
| category | VARCHAR(100) | Genre/category |
| isbn | VARCHAR(50) UNIQUE | ISBN number |
| availability_status | VARCHAR(20) | `available` or `borrowed` |

### borrowers

| Column | Type | Description |
|--------|------|-------------|
| borrower_id | INT (PK, AI) | Primary key |
| lmsb_id | VARCHAR(20) UNIQUE | Auto-generated ID e.g. `LMS0001` |
| borrower_name | VARCHAR(255) | Full name |
| email | VARCHAR(255) UNIQUE | Email address |
| phone | VARCHAR(20) | Phone number |
| hashed_password | VARCHAR(255) | bcrypt hashed |
| role | VARCHAR(20) | Always `borrower` |

### managers

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK, AI) | Primary key |
| lmsm_id | VARCHAR(20) UNIQUE | Auto-generated ID e.g. `LMSM0A1` |
| name | VARCHAR(255) | Full name |
| email | VARCHAR(255) UNIQUE | Email address |
| phone | VARCHAR(20) | Phone number |
| hashed_password | VARCHAR(255) | bcrypt hashed |
| role | VARCHAR(20) | Always `admin` |

### transactions

| Column | Type | Description |
|--------|------|-------------|
| transaction_id | INT (PK, AI) | Primary key |
| book_id | INT (FK → books) | Borrowed book |
| borrower_id | INT (FK → borrowers) | Who borrowed it |
| borrow_date | DATETIME | Auto-captured timestamp |
| return_date | DATETIME NULL | Auto-captured on return |

---

## 7. API Endpoints

### Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/login` | Public | Login with email/LMSB/LMSM ID + password |
| GET | `/auth/me` | All | Get current user profile |
| POST | `/auth/managers` | Admin | Create a new admin manager |

### Books

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/books/` | All | List all books |
| GET | `/books/available` | All | List only available books |
| GET | `/books/{id}` | All | Get book by ID |
| POST | `/books/` | Admin | Add new book |
| PUT | `/books/{id}` | Admin | Update book |
| DELETE | `/books/{id}` | Admin | Delete book |

### Borrowers

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/borrowers/` | Admin | List all borrowers |
| GET | `/borrowers/me` | Borrower | Get own profile |
| GET | `/borrowers/{id}` | All | Get borrower by ID |
| POST | `/borrowers/` | Admin | Add borrower (auto-generates LMSB ID) |
| PUT | `/borrowers/{id}` | Admin | Update borrower |
| DELETE | `/borrowers/{id}` | Admin | Delete borrower |

### Transactions

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/borrow` | All | Borrow a book (captures datetime) |
| POST | `/return` | All | Return a book (captures datetime) |
| GET | `/transactions` | Admin | All transactions |
| GET | `/transactions/my` | Borrower | Own transaction history |
| GET | `/transactions/borrower/{id}` | All | Transactions by borrower ID |

### Search & Dashboard

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/search?q={query}` | All | Search by title, author, category |
| GET | `/dashboard/admin` | Admin | Full stats + borrower report + charts |
| GET | `/dashboard/borrower/me` | Borrower | Own dashboard stats |
| GET | `/dashboard/borrower/{id}` | All | Dashboard by borrower ID |

---

## 8. Setup Instructions

### Prerequisites

| Tool | Version |
|------|---------|
| Python | 3.12+ |
| Node.js | v18+ |
| MySQL | 8.x |
| Git | Any recent |

### Step 1 — Database Setup

```bash
# Add MySQL to PATH (Windows)
$env:PATH = "C:\Program Files\MySQL\MySQL Server 8.4\bin;$env:PATH"

# Login and create database
mysql -u root -p
```

```sql
CREATE DATABASE lms_db;
EXIT;
```

### Step 2 — Backend Setup

```bash
cd C:\Projects\LMS\backend

# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\activate          # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment — edit .env with your MySQL password
# DB_HOST=localhost
# DB_PORT=3306
# DB_USER=root
# DB_PASSWORD=your_password
# DB_NAME=lms_db
# SECRET_KEY=lms_super_secret_key_2026
# ALGORITHM=HS256
# ACCESS_TOKEN_EXPIRE_MINUTES=480

# Start the backend
uvicorn main:app --reload
```

Backend runs at: `http://localhost:8000`
Swagger docs at: `http://localhost:8000/docs`

### Step 3 — Seed Data

```bash
# In a new terminal (venv activated)
cd C:\Projects\LMS\backend
.\venv\Scripts\activate
python seed.py
```

This creates:
- 1 Admin manager (LMSM0A1)
- 500 Books across 12 categories
- 20 Borrowers (LMS0001 — LMS0020)

### Step 4 — Frontend Setup

```bash
cd C:\Projects\LMS\frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

### Step 5 — Login Page Background Image

Place your library background image at:

```
C:\Projects\LMS\frontend\public\library.png
```

---

## 9. Default Credentials

| Role | Login Identifier | Password |
|------|-----------------|----------|
| Admin | `admin@library.com` | `Admin@123` |
| Admin (ID) | `LMSM0A1` | `Admin@123` |
| Borrower 1 | `LMS0001` | `Password@123` |
| Borrower 2 | `LMS0002` | `Password@123` |
| Borrower (email) | `arjun.sharma@email.com` | `Password@123` |

> All 20 seeded borrowers share the default password `Password@123` and can log in using either their email or their LMSB ID.

---

## 10. Project Structure

```
LMS/
│
├── backend/
│   ├── main.py                  # App entry point, CORS, router registration
│   ├── database.py              # SQLAlchemy engine, session, get_db()
│   ├── models.py                # ORM models: Book, Borrower, Manager, Transaction
│   ├── schemas.py               # Pydantic request/response schemas
│   ├── crud.py                  # All database operations and business logic
│   ├── auth.py                  # JWT creation, verification, role guards
│   ├── seed.py                  # 500 books + 20 borrowers + 1 admin
│   ├── .env                     # Environment variables (not committed)
│   ├── requirements.txt
│   └── routers/
│       ├── auth_router.py       # /auth endpoints
│       ├── books.py             # /books endpoints
│       ├── borrowers.py         # /borrowers endpoints
│       ├── transactions.py      # /borrow /return /transactions /search
│       └── dashboard.py         # /dashboard endpoints
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx              # Routes, layout, auth guards
│       ├── App.css              # Global styles
│       ├── main.jsx             # React entry point
│       ├── context/
│       │   └── AuthContext.jsx  # Global auth state (token, role, user)
│       ├── services/
│       │   └── api.js           # Axios instance with JWT interceptor
│       ├── components/
│       │   └── Navbar.jsx       # Role-based sidebar navigation
│       └── pages/
│           ├── Login.jsx        # Login with background image
│           ├── AdminDashboard.jsx    # Charts, borrower report, recent txns
│           ├── BorrowerDashboard.jsx # Stats tiles, capacity meter, active books
│           ├── Books.jsx        # Book listing with click-to-borrow
│           ├── Borrowers.jsx    # Borrower management with LMSB IDs
│           ├── Transactions.jsx # Borrow/Return/History
│           └── Search.jsx       # Search with filters and sorting
│
├── database/
│   └── schema.sql               # MySQL DDL for all tables
│
├── docs/
│   ├── LMS_Architecture_Diagram.png
│   └── LMS_Dataflow_Diagram.png
│
├── screenshots/                 # UI and Postman screenshots
├── .gitignore
└── README.md
```

---

## 11. Screenshots

> Add screenshots to the `screenshots/` folder and reference them below.

| Screen | File |
|--------|------|
| Login Page | `screenshots/login.png` |
| Admin Dashboard | `screenshots/admin_dashboard.png` |
| Borrower Dashboard | `screenshots/borrower_dashboard.png` |
| Books Page | `screenshots/books.png` |
| Borrowers Page | `screenshots/borrowers.png` |
| Transactions Page | `screenshots/transactions.png` |
| Search with Filters | `screenshots/search.png` |
| Swagger API Docs | `screenshots/swagger.png` |
| Postman — Borrow | `screenshots/postman_borrow.png` |
| Postman — Return | `screenshots/postman_return.png` |

---

## 12. Evaluation Criteria Coverage

| Criteria | Weight | Implementation |
|----------|--------|---------------|
| Backend API Development | 25% | 20+ REST endpoints across 5 routers; JWT auth; role guards; exception handling; Swagger at `/docs` |
| Frontend Development | 20% | 7 pages; React hooks; Recharts; Axios; React Router; responsive layout; toast notifications |
| Database Integration | 15% | MySQL 8.x; SQLAlchemy ORM; 4 tables with FK relationships; 500+ seed records |
| CRUD Functionality | 15% | Full CRUD for Books and Borrowers; Borrow/Return transaction lifecycle |
| Search / Filtering | 10% | Keyword search + filter by Category, Author, Status + sort by Title, Author, Category, Status |
| Code Quality | 10% | Layered architecture (routes → crud → models); modular components; `.env` secrets; `.gitignore` |
| Documentation | 5% | This README; Swagger UI; Architecture + Dataflow diagrams; inline code comments |

---

## Key Design Decisions

**Why MySQL over SQLite?**
MySQL demonstrates production-readiness and scalability. It supports concurrent connections, foreign key constraints, and is the industry standard for relational data — making the system ready for future cloud deployment.

**Why JWT with role-based access?**
The system has two distinct user types with different permissions. JWT allows stateless authentication while the role claim (`admin` / `borrower`) controls what each user can see and do — without sessions or cookies.

**Why auto-generated LMSB / LMSM IDs?**
These provide a user-friendly, system-assigned identifier that borrowers can use to log in instead of remembering their email. The sequential format (`LMS0001`) is readable and auditable.

**Why a borrow limit of 5?**
It prevents hoarding of books and ensures fair access for all borrowers. The limit is enforced at the API level (not just UI), so it cannot be bypassed.

---

*Library Management System — Phase 1 · AFDE Jan 2026 · Anshuman Pal*
