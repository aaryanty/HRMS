# HRMS - Human Resource Management System

**🚀 Live App**: https://cozy-marzipan-a6f5c8.netlify.app/

## Project Overview

HRMS is a comprehensive Human Resource Management System designed to streamline HR operations and employee management. The application provides features for employee information management, attendance tracking, and HR administration through an intuitive web interface.

### Key Features
- Employee management and profiles
- Attendance tracking and history
- Employee statistics and insights
- Dashboard for quick overview
- Responsive web interface

---

## Tech Stack

### Backend
- **Framework**: Django 6.0.1
- **API**: Django REST Framework 3.16.1
- **Database**: PostgreSQL
- **CORS Support**: Django CORS Headers 4.9.0
- **Language**: Python 3.13

### Frontend
- **Framework**: React (with Vite bundler)
- **Build Tool**: Vite
- **Language**: JavaScript (ES6+)
- **Styling**: CSS3

### Development Tools
- Virtual Environment: Python venv
- Package Manager (Backend): pip
- Package Manager (Frontend): npm

---

## Steps to Run the Project Locally

### Prerequisites
- Python 3.13 or higher
- Node.js and npm
- Git (optional, for cloning the repository)

### Backend Setup

#### Step 1: Create a Python Virtual Environment

**What is a Virtual Environment?**
A virtual environment is an isolated Python workspace where you can install project-specific dependencies without affecting your system Python installation.

1. **Navigate to the project root directory** (where the `backend` and `frontend` folders are)
   ```bash
   cd /path/to/HRMS
   ```
   Replace `/path/to/HRMS` with your actual project path.

2. **Create a virtual environment named `env`**
   ```bash
   python3 -m venv env
   ```
   This will create a new folder called `env` containing the isolated Python environment.

3. **Verify the virtual environment was created**
   ```bash
   ls -la env
   ```
   You should see folders like `bin`, `lib`, `include`, and `pyvenv.cfg`.

#### Step 2: Activate the Virtual Environment

**Why activate?** 
Activation ensures that Python commands use the isolated environment instead of your system Python.

**On Linux/Mac:**
```bash
source env/bin/activate
```

**On Windows (Command Prompt):**
```bash
env\Scripts\activate.bat
```

**On Windows (PowerShell):**
```bash
env\Scripts\Activate.ps1
```

You'll know it's activated when you see `(env)` at the beginning of your terminal prompt.

#### Step 3: Upgrade pip (Recommended)

It's a good idea to upgrade pip to the latest version:
```bash
pip install --upgrade pip
```

#### Step 4: Install Project Dependencies

1. **Navigate to the backend directory**
   ```bash
   cd backend
   ```

2. **Install all required Python packages from `requirements.txt`**
   ```bash
   pip install -r requirements.txt
   ```
   This will download and install all necessary packages (Django, Django REST Framework, etc.). This may take a few minutes.

#### Step 5: Configure the Database

1. **Apply database migrations** (creates database tables)
   ```bash
   python manage.py migrate
   ```

2. **Create a superuser account** (optional, for accessing Django admin panel)
   ```bash
   python manage.py createsuperuser
   ```
   Follow the prompts to create a username, email, and password.

#### Step 6: Run the Backend Development Server

```bash
python manage.py runserver
```

You should see output like:
```
Starting development server at http://127.0.0.1:8000/
```

The backend API will be available at `http://localhost:8000`

#### Step 7: Deactivate the Virtual Environment (When Done)

When you're finished working, deactivate the virtual environment:
```bash
deactivate
```
The `(env)` prefix will disappear from your terminal prompt.

### Frontend Setup

**Important:** Keep your backend server running (from Backend Setup Step 6) and open a new terminal for the frontend.

1. **Open a new terminal** (don't close the backend terminal)

2. **Navigate to the frontend directory**
   ```bash
   cd /path/to/HRMS/frontend
   ```
   Replace `/path/to/HRMS` with your actual project path.

3. **Check if Node.js and npm are installed**
   ```bash
   node --version
   npm --version
   ```
   If you don't have Node.js installed, download it from [https://nodejs.org/](https://nodejs.org/)

4. **Install frontend dependencies**
   ```bash
   npm install
   ```
   This will create a `node_modules` folder and install all required packages. This may take a few minutes.

5. **Run the development server**
   ```bash
   npm run dev
   ```
   You should see output like:
   ```
   Local:   http://localhost:5173/
   ```

6. **Open the frontend in your browser**
   Click on the URL (usually `http://localhost:5173/`) or paste it into your browser.

### Access the Application

Once both servers are running, you can access:
- **Frontend Application**: http://localhost:5173
- **Backend API**: http://localhost:8000
---

## Assumptions and Limitations

### Assumptions
- Users will run both backend and frontend servers simultaneously for full functionality
- The database is initialized with Django migrations from the `emp` and `api` apps
- CORS is configured to allow requests between frontend and backend
- Python 3.13 is compatible with the current environment setup
- SQLite3 is sufficient for development and testing purposes

### Limitations
- **Database**: SQLite3 is used, which is suitable for development but not recommended for production environments with concurrent users
- **Scalability**: Current architecture is optimized for small to medium-scale deployments
- **Static Files**: Frontend is served from a development server; production deployment will require additional configuration
- **Authentication**: Basic authentication mechanisms may need enhancement for enterprise use
- **Data Persistence**: SQLite database file (`db.sqlite3`) is stored locally; requires backup strategies for data safety


## Project Structure

```
HRMS/
HRMS — Human Resource Management System
=====================================

A full-stack HRMS application: React (Vite) frontend + Django REST backend + PostgreSQL.
Designed for managing employee records and marking daily attendance with an immediate-save UX.

🌟 Features
-----------
- Employee Management
   - Add new employees with validation (unique Emp_id and email)
   - View all employees in a card/list layout
   - Search employees by name, ID, email, or department
   - Delete employee records
   - Duplicate employee ID and email prevention
- Attendance Management
   - Immediate attendance marking (Present/Absent) with per-row saving
   - View attendance records in table format
   - Filter attendance by employee name or date
   - Prevent duplicate attendance records for the same date
   - Automatic date validation
- Dashboard
   - Real-time statistics overview
   - Total employees count
   - Today's attendance summary (Present/Absent counts)

🛠️ Tech Stack
-------------
Frontend
- React (Vite) — fast dev server and build
- React Router — client-side routing
- fetch / axios — HTTP requests
- Tailwind / custom CSS — styling

Backend
- Django + Django REST Framework — API
- PostgreSQL — relational database
- Management commands for daily attendance

📋 Prerequisites
- Node.js 18+ and npm
- Python 3.10+
- PostgreSQL 12+

🚀 Local Setup (Quick)
----------------------
1. Clone the repository

```bash
git clone <repository-url>
cd HRMS
```

2. Backend setup

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS / Linux:
# source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env and update DATABASE_URL with your Postgres credentials
# Example: DATABASE_URL=postgresql://username:password@localhost:5432/hrms_db
python manage.py migrate
python manage.py createsuperuser  # optional
python manage.py runserver 0.0.0.0:8000
```

Backend API: http://localhost:8000

3. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env if needed (default: VITE_API_URL=http://localhost:8000)
npm run dev
```

Frontend dev: http://localhost:5173

📁 Project Structure (condensed)
```
HRMS/
├── backend/
│   ├── manage.py
│   ├── api/                # DRF views & serializers
│   └── emp/                # models, management commands
├── frontend/
│   ├── src/
│   │   ├── config/api.js   # centralized API URLs
│   │   ├── components/     # UI components (LoadingOverlay, Spinner, EmpTable...)
│   │   └── pages/          # Dashboard, EmployeeList, Attendance, EmpAttendanceHistory
├── ARCHITECTURE.md
├── DEPLOYMENT_GUIDE.md
├── QUICK_START.md
└── README.md
```

🧭 API Endpoints (examples)
---------------------------
- Employees
   - `GET /api/employees/` — list employees
   - `POST /api/employees/` — create employee
   - `DELETE /api/employees/{id}/` — delete employee
- Attendance
   - `GET /api/attendance/?date=YYYY-MM-DD` — attendance by date
   - `POST /api/attendance/` — bulk create/update attendance
   - `PUT /api/attendance/{emp_id}/` — immediate update for single employee
   - `GET /api/employees/{id}/attendance/` — employee attendance history

🎨 UI & UX Highlights
--------------------
- Full-screen connecting overlay while backend starts
- Bottom-right toast notifications for success/error
- Per-row saving spinners when marking attendance
- Clickable rows to navigate quickly between employee and history views

🚢 Deployment (summary)
----------------------
- Backend: Render / Railway (Postgres + Django)
- Frontend: Vercel / Netlify (Vite build)
- See `DEPLOYMENT_GUIDE.md` for full instructions

🔒 Validation & Error Handling
-----------------------------
Backend validations include:
- Email format validation
- Duplicate Emp_id and email checks
- Duplicate attendance prevention

Frontend validations include:
- Required fields, email format checks
- Date picker with max date (today)

⚠️ Assumptions & Limitations
---------------------------
Assumptions
- Single admin user (no authentication by default)
- Attendance marked only for dates up to today

Limitations
- No user auth/roles
- Minimal attendance editing (create/view primary)

🧪 Testing the Application
-------------------------
1. Create an employee via UI
2. Mark attendance for today; observe toast and per-row spinner
3. Visit employee history page to verify records

📦 Developer Commands
---------------------
Backend:
```bash
python manage.py runserver          # dev server
python manage.py migrate
python manage.py create_daily_attendance
```

Frontend:
```bash
npm run dev
npm run build
npm run preview
```

📚 See Also
- ARCHITECTURE.md — detailed architecture notes
- DEPLOYMENT_GUIDE.md — deployment steps
- QUICK_START.md — quick local setup commands

🤝 Support
If you want CI/CD (GitHub Actions) or deployment scripts added, I can add them.

Built with ❤️ using React + Django + PostgreSQL
