# API Configuration - Quick Reference Guide

## 🎯 Overview
All hardcoded API URLs have been replaced with a centralized configuration file. You now only need to change the base URL in **ONE PLACE** to update it across the entire application.

## 📁 Configuration File Location
```
frontend/src/config/api.js
```

## 🔧 How to Change the Server Domain

### Step 1: Open the config file
Open `src/config/api.js`

### Step 2: Change the BASE_URL
```javascript
// ❌ BEFORE (localhost)
const BASE_URL = 'http://localhost:8000';

// ✅ AFTER (Render.com production server)
const BASE_URL = 'https://your-app-name.onrender.com';
```

### Step 3: Save and restart
That's it! All API calls throughout your app will automatically use the new URL.

---

## 📋 Available API Endpoints

The config file exports these pre-configured endpoints:

```javascript
config.API.EMPLOYEES                    // /api/employees/
config.API.ATTENDANCE                   // /api/attendance/
config.API.ATTENDANCE_BY_DATE(date)     // /api/attendance/by-date/?date={date}
config.API.EMPLOYEE_ATTENDANCE(id)      // /api/employees/{id}/attendance/
config.API.DELETE_EMPLOYEE(id)          // /api/employees/{id}/
config.BASE_URL                         // Base URL only
```

---

## 🔗 Files Updated

All these files now use the centralized config:

1. ✅ **App.jsx** - Backend connection check
2. ✅ **Stats.jsx** - Dashboard statistics (employees, present, absent)
3. ✅ **EmpAddForm.jsx** - Add new employee
4. ✅ **EmpTable.jsx** - Delete employee
5. ✅ **EmployeeListPage.jsx** - Fetch employees list
6. ✅ **AttendancePage.jsx** - Attendance operations (3 endpoints)
7. ✅ **EmpAttendanceHistory.jsx** - Employee attendance history

---

## 💡 Example Usage in Components

### Before (Hardcoded):
```javascript
const response = await fetch('http://localhost:8000/api/employees/');
```

### After (Using config):
```javascript
import config from '../config/api';

const response = await fetch(config.API.EMPLOYEES);
```

---

## 🚀 Common Server URLs

Replace `BASE_URL` with any of these based on your environment:

### Local Development
```javascript
const BASE_URL = 'http://localhost:8000';
```

### Render.com Production
```javascript
const BASE_URL = 'https://your-hrms-app.onrender.com';
```

### Custom Domain
```javascript
const BASE_URL = 'https://api.yourcompany.com';
```

### Different Port
```javascript
const BASE_URL = 'http://localhost:5000';
```

---

## ⚡ Benefits

✅ Change server URL in **1 file only**  
✅ No more scattered `localhost:8000` references  
✅ Easy to manage multiple environments  
✅ Centralized endpoint management  
✅ Cleaner, DRY code  

---

## 📝 Adding New Endpoints

If you need to add more API endpoints, edit `src/config/api.js`:

```javascript
export default {
  BASE_URL,
  API: {
    EMPLOYEES: `${BASE_URL}/api/employees/`,
    ATTENDANCE: `${BASE_URL}/api/attendance/`,
    // Add your new endpoint here:
    NEW_ENDPOINT: `${BASE_URL}/api/new-endpoint/`,
  }
};
```

Then use it in your component:
```javascript
import config from '../config/api';
const response = await fetch(config.API.NEW_ENDPOINT);
```

---

## ℹ️ Current Configuration

**Current Base URL:** `http://localhost:8000`

To use the app with your Render.com backend:
1. Get your Render app URL (e.g., `https://hrms-backend.onrender.com`)
2. Replace it in `src/config/api.js`
3. Restart `npm run dev`

That's all! Happy coding! 🎉
