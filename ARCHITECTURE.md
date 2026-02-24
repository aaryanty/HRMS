HRMS Project Architecture
=========================

Overview
--------
This repository contains a Django REST backend and a React frontend (Vite). The project is organized to keep concerns separated: the backend exposes REST endpoints and business logic, the frontend consumes those APIs and provides a responsive UI with robust network/error handling.

High-level Components
---------------------
- Backend: Django project located in `backend/` with apps `api` and `emp`.
- Frontend: Vite + React app in `frontend/` with reusable components and pages.
- Shared design goals: clear separation of concerns, single source for API URLs, friendly UI for network states, immediate attendance marking.

Backend (Django)
-----------------
Architecture style: Layers resembling Models → Services/Views → Serializers → URLs.

Key concepts & files
- Models (data): `backend/emp/models.py`
  - `Employee` and `Attendance` models. `Attendance` enforces unique constraint per employee + date.
- API views (controllers): `backend/api/views.py`
  - View classes and function-based views that implement REST endpoints.
  - Example added: `IndividualAttendanceUpdateView` — accepts PUT requests to create/update an employee's attendance for a given date.
- Serializers: `backend/api/serializers.py` — translate model instances ↔ JSON.
- URLs (routing): `backend/api/urls.py` — registers endpoints such as attendance and employee routes.
- Management commands: `backend/emp/management/commands/create_daily_attendance.py` — utility to create daily attendance records (recommended to schedule daily via cron, Task Scheduler, or Celery Beat).

Responsibilities
- Models: database schema, constraints, relationships.
- Views/Services: business validation, update-or-create logic, preventing duplicates.
- Serializers: input validation and shaping responses.
- Management command: scheduled seeding of daily records.

Backend API (examples)
- `GET /api/employees/` — list employees
- `POST /api/employees/` — create employee
- `DELETE /api/employees/{id}/` — delete employee
- `GET /api/attendance/?date=YYYY-MM-DD` — attendance for a date
- `POST /api/attendance/` — bulk create/update attendance (existing endpoint)
- `PUT /api/attendance/{emp_id}/` — (added) immediate update for single employee attendance
- `GET /api/employees/{id}/attendance/` — per-employee attendance history

Frontend (React + Vite)
-----------------------
Design: component-driven UI, central API configuration, resilient network/error UX.

Key files and folders
- `frontend/src/config/api.js` — centralized `BASE_URL` and endpoint helpers (change one line to point to different backend URL).
- Pages (routes): `frontend/src/pages/`
  - `DashboardPage.jsx` — main aggregates & stats
  - `EmployeeListPage.jsx` — employee management UI
  - `AttendancePage.jsx` — daily marking UI; immediate marking on click
  - `EmpAttendanceHistory.jsx` — per-employee attendance history
- Components: `frontend/src/components/`
  - `LoadingOverlay.jsx` — full-screen connecting overlay while backend starts
  - `CardSpinner.jsx`, `Spinner.jsx` — inline compact spinners
  - `ErrorNotification.jsx` — toast-style error notifications
  - `NetworkStatus.jsx` — online/offline indicator
  - `EmpTable.jsx` — employee list table (rows are clickable to attendance history)
  - `Pagination.jsx`, `Calendar.jsx`, `NavBar.jsx`, `SideBar.jsx`, etc.

Important UI Behavior implemented
- Immediate attendance marking: clicking Present/Absent calls `PUT /api/attendance/{emp_id}/` and updates the UI row on success (no Save button required).
- Connecting overlay: while backend is unavailable the app shows a full-screen `LoadingOverlay` (animated). During retry attempts an inline error toast is suppressed until retries are exhausted.
- One-time auto-reload: when the backend becomes available after waiting the app attempts a reload so dashboard values are fetched afresh. Reload logic includes safeguards (session-based cooldown) to avoid reload loops.
- Centralized API endpoints: all network calls use `config.API.*` helpers to avoid scattering base URLs.

Routing
- Frontend routes are configured in `src/App.jsx` with React Router. Important routes include:
  - `/` → Dashboard
  - `/emp` → Employee list
  - `/attendance` → Attendance today UI
  - `/attendance/history/:id` → Employee attendance history

Error & Network Handling
- Retry logic in `src/App.jsx` checks backend connectivity (with timeout and retry attempts).
- `ErrorNotification` displays actionable retry buttons when retries are exhausted.
- `NetworkStatus` listens to `online`/`offline` events to show connectivity changes.

Development & Testing
---------------------
- Run backend:
  - Activate your Python environment and run `python manage.py runserver` inside `backend/`.
  - Use the management command to seed daily attendance for testing: `python manage.py create_daily_attendance` (or schedule it).
- Run frontend:
  - `cd frontend && npm install && npm run dev`
  - Change backend URL in `frontend/src/config/api.js` if your API is on a different host/port.
- Testing tips:
  - Test immediate attendance marking by clicking Present/Absent and verify backend receives `PUT` requests and UI updates.
  - Stop backend, load the frontend to observe the `LoadingOverlay`, then start backend and confirm auto-reload behavior.

Deployment Notes
----------------
- Backend: standard Django deployment (gunicorn/uwsgi + Nginx) or platform like Render/Heroku. If using Render, deployments may cause a short startup time — the frontend’s connecting overlay handles that.
- Frontend: build with `npm run build` and serve static files via a CDN or hosting provider.
- Scheduling `create_daily_attendance`:
  - Linux: cron job running daily at midnight
  - Windows: Task Scheduler
  - Recommended for scale: use Celery + celery-beat to schedule tasks inside the Django app.

Best Practices & Patterns used
-----------------------------
- Single Responsibility (components, views, services)
- Repository/Service-ish separation on the backend (views call into careful business logic that uses models/serializers)
- Centralized API configuration for easy environment switching
- Optimistic UI updates when marking attendance: update local state after successful response
- Defensive network UX: clear loading overlay, retries, friendly toasts, per-row spinners

Adding a new feature (example: add `Leave` status with reason)
1. Backend:
   - Add field(s) to `Attendance` model (e.g., `reason`, `status` enum). Create a migration.
   - Add serializer fields in `api/serializers.py`.
   - Update views to accept and validate the `reason` field.
2. Frontend:
   - Add UI control to select `Leave` and input a reason in `AttendancePage.jsx`.
   - Update the immediate marking `PUT` payload to include `reason`.
   - Update `EmpAttendanceHistory.jsx` to display `reason`.
3. Tests:
   - Add unit tests for serializer/validation and view behavior.
   - Add frontend integration/UX tests if available.

File tree (condensed)
```
README.md
backend/
  manage.py
  requirements.txt
  api/
    admin.py
    apps.py
    models.py
    serializers.py
    views.py
    urls.py
    tests.py
  emp/
    models.py
    admin.py
    management/commands/create_daily_attendance.py
    migrations/
  hrms/
    settings.py
    urls.py
frontend/
  package.json
  src/
    config/api.js
    App.jsx
    main.jsx
    pages/
      DashboardPage.jsx
      EmployeeListPage.jsx
      AttendancePage.jsx
      EmpAttendanceHistory.jsx
    components/
      LoadingOverlay.jsx
      Spinner.jsx
      CardSpinner.jsx
      ErrorNotification.jsx
      NetworkStatus.jsx
      EmpTable.jsx
      Calendar.jsx
      Pagination.jsx
```

Why this structure
------------------
- Clear separation of UI vs server logic
- Easy to change backend URL via one config file
- UX resilient to network/backend startup delays
- Logical, testable backend layers (models/serializers/views/commands)

If you want
-----------
- I can add a short diagram (Mermaid) showing request flow.
- I can add specific examples of HTTP payloads for each endpoint.
- I can add CI suggestions (lint, tests, build) and deployment scripts.


Created by: your dev assistant — edits made to reflect the current code in this workspace.
