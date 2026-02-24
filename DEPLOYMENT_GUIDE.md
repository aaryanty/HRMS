HRMS - Deployment Guide
=======================

Overview
--------
This guide walks through deploying the HRMS project in this repository (Django backend + React frontend built with Vite). Recommended quick stack:

- Backend + Database: Render (Postgres) or Railway
- Frontend: Vercel or Netlify

Estimated time: 30–60 minutes (backend provisioning + initial deploy may take longer on free tiers).

Prerequisites
-------------
- GitHub account with the project pushed to a repository
- Render / Vercel (or alternatives) accounts
- Your local development environment (Python, Node.js, git)

Repository structure (relevant)
```
backend/                # Django backend (project: hrms)
  manage.py
  hrms/                 # django project settings (hrms/settings.py)
  api/                  # DRF views/serializers
  emp/                  # models, management command
frontend/               # Vite + React frontend
  package.json
  src/
    config/api.js       # single place to change BASE_URL
    App.jsx
```

Part 0 — Push code to GitHub
----------------------------
If your project is not already on GitHub, push it now from the repository root:

```bash
git init
git add .
git commit -m "Initial commit - HRMS"
# create a repo on GitHub and replace the URL below
git remote add origin https://github.com/YOUR_USERNAME/hrms.git
git branch -M main
git push -u origin main
```

Part 1 — Deploy the Backend (Django) on Render (recommended)
-----------------------------------------------------------
1. Create Render account and connect GitHub.
2. Create a PostgreSQL database on Render:
   - Dashboard → New + → PostgreSQL
   - Choose free plan if available.
   - Wait for DB to provision and copy the Internal/Connection URL.

3. Create a Web Service for the backend:
   - Dashboard → New + → Web Service → Connect GitHub → Select your repo
   - When configuring the service:
     - Name: `hrms-backend`
     - Branch: `main`
     - Root Directory: `backend`
     - Environment: `Python 3` (Render will detect)
     - Build Command: `pip install -r requirements.txt && python manage.py collectstatic --noinput`
     - Start Command: `gunicorn hrms.wsgi:application --bind 0.0.0.0:$PORT`
   - Add Environment Variables (Render Dashboard → Environment):
     - `DATABASE_URL` = Render Postgres internal URL (postgresql://...)
     - `DJANGO_SECRET_KEY` = (strong secret value)
     - `DEBUG` = `False`
     - `ALLOWED_HOSTS` = `*` (or your frontend URL later)
     - `CORS_ALLOWED_ORIGINS` = `*` (temporarily; lock down after frontend deploy)
   - Click Create Web Service and wait for initial build.

4. Apply Migrations and (if needed) create a superuser:
   - Use Render's dashboard Shell or deploy script to run:

```bash
# from the web service console or a one-off shell
python manage.py migrate
python manage.py createsuperuser
```

5. Verify Backend
   - Visit `https://<your-backend>.onrender.com/api/` or `https://<your-backend>.onrender.com/admin` to confirm.
   - Confirm `GET /api/employees/` returns 200 or an empty array.

Notes for other platforms:
- Railway: create a PostgreSQL service, set `DATABASE_URL`, deploy the backend service pointing to `backend/` directory.
- For Docker deployments: provide a suitable `Dockerfile` and adjust Render/Docker environment variables.

Part 2 — Configure CORS and Environment
---------------------------------------
- After you have the frontend URL, update `CORS_ALLOWED_ORIGINS` (or `CORS_ALLOWED_ORIGINS` env var used by your settings) to only allow that origin.
- In `backend/hrms/settings.py` ensure CORS is configured via `django-cors-headers`:

```py
CORS_ALLOWED_ORIGINS = os.getenv('CORS_ALLOWED_ORIGINS', '*').split(',')
```

Part 3 — Deploy Frontend (Vite) to Vercel
-----------------------------------------
1. Create a Vercel account and connect GitHub.
2. Add a new Project → Import Git Repository → Select your repo.
3. Configure:
   - Framework Preset: `Vite`
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Add Environment Variable in Vercel (Project Settings → Environment Variables):
   - `VITE_API_URL` = `https://<your-backend>.onrender.com` (or your backend URL)
5. Deploy and wait for the build to finish. Copy the frontend URL.
6. Update `CORS_ALLOWED_ORIGINS` in backend to include your Vercel domain and redeploy backend or update env var.

Alternative: Netlify
- Build command: `npm run build`
- Publish directory: `dist`
- Set `VITE_API_URL` environment variable similar to Vercel.

Part 4 — Update frontend `src/config/api.js` (optional local override)
--------------------------------------------------------------------
If you prefer to point locally or change the API at runtime, edit `frontend/src/config/api.js`:

```js
const BASE_URL = 'https://<your-backend>.onrender.com';
export default { BASE_URL, API: { EMPLOYEES: `${BASE_URL}/api/employees/`, /* ... */ } }
```

Commit & push the change for production (or use environment variables in Vercel instead of hardcoding).

Part 5 — Verify End-to-End
--------------------------
1. Visit the frontend URL.
2. Verify Dashboard loads counts and spinners disappear (if backend is ready).
3. Test pages:
   - Employee List: add, search, delete employees.
   - Attendance Page: mark Present/Absent and confirm immediate save.
   - Employee History: open an employee and verify historical records.

Troubleshooting
---------------
1. Frontend shows "Failed to fetch" or CORS errors:
   - Ensure backend `CORS_ALLOWED_ORIGINS` contains the frontend domain exactly.
   - Confirm `VITE_API_URL` is set correctly in Vercel.
2. Backend build fails (dependencies):
   - Check `requirements.txt` for pinned versions.
   - Review build logs in Render/Railway for missing system libraries.
3. Application doesn't respond (502/503):
   - Check backend logs for traceback (Render dashboard → service → logs).
   - Check migrations ran successfully and DB connection is healthy.
4. Backend slow on first request:
   - Free tiers may cold-start; wait ~20–60s for the app to be ready.

Advanced / Production Recommendations
-----------------------------------
- Use a proper secrets store for `DJANGO_SECRET_KEY` and DB credentials.
- Use `gunicorn` with multiple workers and tune `timeout`.
- Use HTTPS / SSL (Render & Vercel provide by default).
- Add monitoring and health-check endpoints for uptime checks.

Deployment Checklist
--------------------
- [ ] Repo pushed to GitHub
- [ ] Postgres DB created and `DATABASE_URL` set
- [ ] Backend deployed and migrations applied
- [ ] Frontend deployed with `VITE_API_URL` set
- [ ] CORS configured to frontend origin
- [ ] End-to-end tests passed (add a few employees, mark attendance)

Optional: Scheduling daily attendance creation
---------------------------------------------
- Use the management command `python manage.py create_daily_attendance`.
- Schedule it via cron, Windows Task Scheduler, or run it via Celery Beat.

If you'd like, I can:
- Add exact Render/Vercel screenshots and env var examples.
- Add CI snippets (GitHub Actions) to auto-deploy on push to `main`.


Happy deploying! 🚀
