import { useEffect, useState, useRef } from 'react'
import { Routes, Route } from 'react-router-dom'
import DashboardPage from './pages/DashboardPage'
import EmployeeList from './pages/EmployeeListPage'
import AttendancePage from './pages/AttendancePage'
import EmpAttendanceHistory from './pages/EmpAttendanceHistory'
import LoadingOverlay from './components/LoadingOverlay'
import ErrorNotification from './components/ErrorNotification'
import NetworkStatus from './components/NetworkStatus'
import config from './config/api'

function App() {
  const [isConnecting, setIsConnecting] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const wasWaitingRef = useRef(false);
  const maxRetries = 5;

  useEffect(() => {
    checkBackendConnection();
  }, []);

  const checkBackendConnection = async () => {
    setIsConnecting(true);
    wasWaitingRef.current = true;
    // do not set hasError here; only show error after exhausting retries
    
    try {
      // Check if we have internet connection
      if (!navigator.onLine) {
        throw new Error('No internet connection');
      }

      // Try to connect to the backend with a timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
      
      const response = await fetch(config.API.EMPLOYEES, {
        signal: controller.signal,
        method: 'GET'
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        if (response.status >= 500) {
          throw new Error('Backend server is unavailable');
        } else {
          throw new Error(`Server responded with status ${response.status}`);
        }
      }
      
      // Connection successful
      setRetryCount(0);
      // If we were waiting (retries or initial connect), reload to ensure pages fetch fresh data
      if (wasWaitingRef.current) {
        // Reload only if last automatic reload was more than `minInterval` ago.
        // This prevents infinite reload loops while allowing reload after the backend comes back.
        const reloadKey = 'hrms_backend_reloaded_ts';
        const minInterval = 30 * 1000; // 30 seconds
        const last = parseInt(sessionStorage.getItem(reloadKey) || '0', 10) || 0;
        const now = Date.now();
        if (!last || (now - last) > minInterval) {
          try { sessionStorage.setItem(reloadKey, String(now)); } catch (e) { /* ignore */ }
          // Small timeout to ensure state updates settle
          setTimeout(() => {
            try { window.location.reload(); } catch (e) { /* ignore */ }
          }, 200);
          return;
        }
        // too soon since last reload; skip reload and continue
        wasWaitingRef.current = false;
      }
      setIsConnecting(false);
    } catch (error) {
      console.error('Backend connection error:', error);
      // Only set error state after retries exhausted
      if (retryCount < maxRetries) {
        setErrorMessage(`Unable to connect to server. Attempt ${retryCount + 1}/${maxRetries}. Retrying in 3 seconds...`);
        
        // Retry after 3 seconds
        const retryTimeout = setTimeout(() => {
          setRetryCount(prev => prev + 1);
          checkBackendConnection();
        }, 3000);

        return () => clearTimeout(retryTimeout);
      } else {
        setErrorMessage('Unable to connect to server after multiple attempts. Please check your connection and try refreshing.');
        setIsConnecting(false);
        setHasError(true);
        wasWaitingRef.current = false;
      }
    }
  };

  const handleRetry = () => {
    setRetryCount(0);
    checkBackendConnection();
  };

  return (
    <>
      <LoadingOverlay isVisible={isConnecting} />
      {hasError && <ErrorNotification message={errorMessage} onRetry={handleRetry} />}
      <NetworkStatus />
      <Routes>
        <Route path='/' element={<DashboardPage/>}></Route>
        <Route path='/emp' element={<EmployeeList/>}></Route>
        <Route path='/attendance' element={<AttendancePage></AttendancePage>}></Route>
        <Route path='/attendance/history/:id' element={<EmpAttendanceHistory></EmpAttendanceHistory>}></Route>
      </Routes>
    </>
  )
}

export default App
