/**
 * API Configuration
 * Change the BASE_URL variable below to update the server domain across the entire application
 */

// Change this to your server domain
const BASE_URL = 'https://hrmsv2-0.onrender.com';

// Export the configuration
export default {
  BASE_URL,
  API: {
    EMPLOYEES: `${BASE_URL}/api/employees/`,
    ATTENDANCE: `${BASE_URL}/api/attendance/`,
    ATTENDANCE_BY_DATE: (date) => `${BASE_URL}/api/attendance/by-date/?date=${date}`,
    ATTENDANCE_UPDATE: (empId) => `${BASE_URL}/api/attendance/${empId}/`,
    EMPLOYEE_ATTENDANCE: (id) => `${BASE_URL}/api/employees/${id}/attendance/`,
    DELETE_EMPLOYEE: (id) => `${BASE_URL}/api/employees/${id}/`,
  }
};
