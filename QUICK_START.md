HRMS - Quick Start Commands
===========================

Purpose
-------
This quick-start contains the minimal commands to get the HRMS project running locally (backend + frontend), test basic flows, and prepare for deployment. Use this when you want to run and validate the app quickly.

Prerequisites
-------------
- Git installed
- Python 3.10+ and pip
- Node.js 18+ and npm
- PostgreSQL (local) or use the DB connection from `backend/` settings

Project layout (relevant)
```
backend/    # Django project (manage.py)
frontend/   # Vite + React app
ARCHITECTURE.md
DEPLOYMENT_GUIDE.md
QUICK_START.md
```

1) Prepare local Python environment (backend)
-------------------------------------------
Open a terminal and run (Windows example):

```powershell
cd C:\Users\Aaryan\Desktop\project\HRMS\backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

If you use macOS / Linux:

```bash
cd /path/to/project/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

2) Configure local database (Postgres)
--------------------------------------
Option A — Local PostgreSQL server (recommended for parity):

```sql
-- Use psql or pgAdmin; example SQL commands:
CREATE USER hrms_user WITH PASSWORD 'hrms_password';
ALTER ROLE hrms_user WITH CREATEDB;
CREATE DATABASE hrms_db OWNER hrms_user;
```

Then set the `DATABASE_URL` environment variable (Windows Powershell example):

```powershell
$env:DATABASE_URL = "postgresql://hrms_user:hrms_password@localhost:5432/hrms_db"
```

Option B — Use SQLite for quick dev (if settings allow):
- No DB setup required. Edit `backend/hrms/settings.py` to point to SQLite if necessary.

3) Run backend migrations and (optionally) seed daily attendance
----------------------------------------------------------------
Run migrations and create a superuser:

```powershell
cd backend
venv\Scripts\activate
python manage.py migrate
python manage.py createsuperuser
```

(Optional) Create today's attendance records using the management command:

```powershell
python manage.py create_daily_attendance
```

4) Start backend server
------------------------
Run Django development server:

```powershell
python manage.py runserver 0.0.0.0:8000
```

- Backend API base URL: http://localhost:8000
- API docs (if enabled): http://localhost:8000/api/ or http://localhost:8000/docs

5) Prepare frontend (Node + Vite)
---------------------------------
Open another terminal for frontend:

```powershell
cd C:\Users\Aaryan\Desktop\project\HRMS\frontend
npm install
# start dev server
npm run dev
```

- Frontend dev URL (Vite): http://localhost:5173 (Vite may choose another port if 5173 is busy)

6) Quick test flow (manual)
---------------------------
- Open the frontend URL in browser.
- Employee List:
  - Add a few employees via the UI.
  - Search / filter / delete to check behavior.
- Attendance Page:
  - Select today's date and click Present/Absent — each click performs an immediate `PUT /api/attendance/{emp_id}/` request.
  - Verify row shows check-in time and a success toast.
- Employee History:
  - Click an employee row (or History) to view attendance history.

7) Useful local debugging commands
----------------------------------
- View backend logs (in the terminal where you ran `runserver`).
- Test API endpoints with curl / httpie / Postman:

```bash
# example: list employees
curl http://localhost:8000/api/employees/

# example: update attendance for employee with emp_id 5
curl -X PUT http://localhost:8000/api/attendance/5/ -H "Content-Type: application/json" -d '{"status":"Present","check_in_time":"09:30","attendance_date":"2026-02-24"}'
```

8) Notes about configuration
----------------------------
- Central API configuration: `frontend/src/config/api.js` controls the `BASE_URL` used across the frontend. Update it to point to production backend when deploying.
- Connecting overlay and retry logic are implemented in `src/App.jsx`. If the backend is starting slowly (cold start), the frontend shows a full-screen overlay and will attempt to reload automatically once the backend is reachable.

9) Preparing to deploy
-----------------------
- Ensure `requirements.txt` and `package.json` are up-to-date.
- Commit and push your code to GitHub.
- Follow `DEPLOYMENT_GUIDE.md` for Render (backend) + Vercel/Netlify (frontend).

10) Submission checklist
------------------------
Save these items for submission or verification:
- Live frontend URL
- Live backend URL (API)
- GitHub repo URL
- Confirmed features: add employee, mark attendance, view employee history

Need help automating these steps (scripts or GitHub Actions)? Tell me which parts to script and I will add them (local helper scripts or CI/CD workflow examples).