import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar'; 
import SideBar from '../components/SideBar'; 
import Stats from '../components/Stats';
import Calendar from '../components/Calendar';
import Pagination from '../components/Pagination';
import Spinner from '../components/Spinner';
import config from '../config/api';

export default function AttendancePage(){
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [employees, setEmployees] = useState([]);
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [selectedDepartment, setSelectedDepartment] = useState('All Departments');
    const [departments, setDepartments] = useState(['All Departments']);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [savingId, setSavingId] = useState(null);
    const [notification, setNotification] = useState(null);
    const itemsPerPage = 10;
    const navigate = useNavigate();

    useEffect(() => {
        fetchEmployees();
    }, []);

    useEffect(() => {
        if (employees.length > 0) {
            fetchAttendanceForDate(selectedDate);
        }
    }, [selectedDate, employees.length]);

    useEffect(() => {
        setCurrentPage(1);
    }, [selectedDepartment]);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const response = await fetch(config.API.EMPLOYEES);
            if (!response.ok) {
                throw new Error('Failed to fetch employees');
            }
            const data = await response.json();
            setEmployees(data);

            const uniqueDepts = ['All Departments', ...new Set(data.map(emp => emp.Department))];
            setDepartments(uniqueDepts);
            
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching employees:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchAttendanceForDate = async (date) => {
        try {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;
            
            const response = await fetch(config.API.ATTENDANCE_BY_DATE(dateStr));
            const savedAttendance = await response.json();
            
            const attendanceMap = {};
            savedAttendance.forEach(record => {
                attendanceMap[record.employee] = record;
            });
            
            const initialRecords = employees.map(emp => ({
                id: emp.id,
                name: emp.Full_name,
                empId: emp.Emp_id,
                department: emp.Department,
                checkIn: savedAttendance.find(att => att.employee === emp.id)?.check_in_time 
                    ? formatTime(savedAttendance.find(att => att.employee === emp.id)?.check_in_time) 
                    : '',
                status: attendanceMap[emp.id]?.status || 'Absent'
            }));
            setAttendanceRecords(initialRecords);
        } catch (err) {
            console.error('Error fetching attendance for date:', err);
            const initialRecords = employees.map(emp => ({
                id: emp.id,
                name: emp.Full_name,
                empId: emp.Emp_id,
                department: emp.Department,
                checkIn: '',
                status: 'Absent'
            }));
            setAttendanceRecords(initialRecords);
        }
    };

    const formatTime = (timeStr) => {
        if (!timeStr) return null;
        try {
            const [hours, minutes] = timeStr.split(':');
            const hour = parseInt(hours);
            const ampm = hour >= 12 ? 'PM' : 'AM';
            const displayHour = hour % 12 || 12;
            return `${displayHour}:${minutes} ${ampm}`;
        } catch (e) {
            return null;
        }
    };

    const formatNotificationMessage = (msg) => {
        if (!msg) return '';
        if (typeof msg === 'string') return msg;
        if (msg instanceof Error) return msg.message || 'An error occurred';
        if (typeof msg === 'object') {
            if (msg.detail) return msg.detail;
            if (msg.error) return msg.error;
            if (msg.message) return msg.message;
            try {
                const s = JSON.stringify(msg);
                return s.length > 200 ? s.slice(0, 197) + '...' : s;
            } catch (e) {
                return 'An error occurred';
            }
        }
        return String(msg);
    };

    const showNotification = (message, type = 'info') => {
        const text = formatNotificationMessage(message);
        if (!text) return;
        setNotification({ message: text, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const handleStatusChange = async (empId, newStatus) => {
        try {
            setSavingId(empId);
            
            const year = selectedDate.getFullYear();
            const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
            const day = String(selectedDate.getDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;

            const checkInTime = newStatus === 'Present' 
                ? new Date().toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit',
                    hour12: true 
                })
                : null;

            const response = await fetch(config.API.ATTENDANCE_UPDATE(empId), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: newStatus,
                    check_in_time: checkInTime,
                    attendance_date: dateStr
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to update attendance');
            }

            // Update local state
            setAttendanceRecords(prev =>
                prev.map(record =>
                    record.id === empId
                        ? {
                            ...record,
                            status: newStatus,
                            checkIn: checkInTime || ''
                        }
                        : record
                )
            );

            showNotification(`Attendance marked as ${newStatus}`, 'success');
        } catch (error) {
            console.error('Error updating attendance:', error);
            showNotification(error, 'error');
        } finally {
            setSavingId(null);
        }
    };

    const handleMarkAllPresent = async () => {
        try {
            const year = selectedDate.getFullYear();
            const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
            const day = String(selectedDate.getDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;
            
            const checkInTime = new Date().toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
            });

            const updates = filteredRecords.map(record => 
                fetch(config.API.ATTENDANCE_UPDATE(record.id), {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        status: 'Present',
                        check_in_time: checkInTime,
                        attendance_date: dateStr
                    })
                })
            );

            const results = await Promise.all(updates);
            const allSuccess = results.every(r => r.ok);

            if (allSuccess) {
                setAttendanceRecords(prev =>
                    prev.map(record => ({
                        ...record,
                        status: 'Present',
                        checkIn: checkInTime
                    }))
                );
                showNotification(`All visible employees marked as Present`, 'success');
            } else {
                showNotification('Some records failed to update', 'error');
            }
        } catch (error) {
            console.error('Error marking all present:', error);
            showNotification(error, 'error');
        }
    };

    const filteredRecords = selectedDepartment === 'All Departments' 
        ? attendanceRecords 
        : attendanceRecords.filter(record => record.department === selectedDepartment);

    const totalPages = Math.ceil(filteredRecords.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedRecords = filteredRecords.slice(startIndex, endIndex);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    const formattedDate = selectedDate.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });

    return (
        <div className="bg-background-light dark:bg-background-dark font-display text-[#111418] dark:text-white antialiased min-h-screen flex">
            <SideBar />
            <div className="flex-1 flex flex-col min-w-0">
                <NavBar />
                <main className="flex-1 px-4 md:px-10 lg:px-40 py-8">
                    <div className="max-w-[1200px] mx-auto flex flex-col gap-6">
                        {/* Notification Toast */}
                        {notification && (
                            <div
                                role="status"
                                aria-live="polite"
                                className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 px-4 py-3 rounded-md text-sm z-50 shadow-lg text-white flex items-center gap-3 transition-transform duration-200 ease-out`}
                            >
                                <span className={`material-symbols-outlined ${notification.type === 'success' ? 'text-green-200' : notification.type === 'error' ? 'text-red-200' : 'text-blue-200'}`}>
                                    {notification.type === 'success' ? 'check_circle' : notification.type === 'error' ? 'error' : 'info'}
                                </span>
                                <div className={`${notification.type === 'success' ? 'bg-green-600' : notification.type === 'error' ? 'bg-red-600' : 'bg-blue-600'} px-4 py-2 rounded-md`}>{notification.message}</div>
                            </div>
                        )}

                        {/* Header */}
                        <div className="flex flex-col gap-1">
                            <h1 className="text-[#0d131b] dark:text-slate-100 text-4xl font-black leading-tight tracking-[-0.033em]">
                                Attendance Tracking & Logs
                            </h1>
                            <p className="text-[#4c6c9a] dark:text-slate-400 text-base font-normal leading-normal">
                                Manage daily employee presence and attendance records
                            </p>
                        </div>

                        <Stats></Stats>
                        
                        <div className="flex flex-col lg:flex-row gap-6">
                            <Calendar 
                                onDateSelect={setSelectedDate} 
                                onMarkAllPresent={handleMarkAllPresent}>
                            </Calendar>
                            <section className="flex-1 flex flex-col gap-4">
                                <div className="bg-white dark:bg-slate-800 rounded-xl border border-[#cfd9e7] dark:border-slate-700 overflow-hidden shadow-sm">
                                    <div className="flex flex-wrap items-center justify-between p-4 border-b border-[#e7ecf3] dark:border-slate-700 gap-4">
                                        <h2 className="text-[#0d131b] dark:text-slate-100 text-lg font-bold leading-tight tracking-[-0.015em]">
                                            Daily Logs: {formattedDate}
                                        </h2>
                                        <div className="flex gap-2">
                                            <select 
                                                value={selectedDepartment}
                                                onChange={(e) => setSelectedDepartment(e.target.value)}
                                                className="form-select text-sm rounded-lg border-[#cfd9e7] dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-primary focus:border-primary">
                                                {departments.map((dept) => (
                                                    <option key={dept} value={dept}>{dept}</option>
                                                ))}
                                            </select>
                                            <button className="p-2 border border-[#cfd9e7] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800">
                                                <span className="material-symbols-outlined !text-lg">filter_list</span>
                                            </button>
                                        </div>
                                    </div>
                                    <div className="overflow-x-auto">
                                        {loading && (
                                            <Spinner message="Loading attendance records..." />
                                        )}
                                        {error && <p className="text-center py-8 text-red-500">Error: {error}</p>}
                                        {!loading && !error && (
                                            <table className="w-full text-left">
                                                <thead>
                                                    <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-[#e7ecf3] dark:border-slate-700">
                                                        <th className="px-6 py-4 text-xs font-bold text-[#4c6c9a] uppercase tracking-wider">Employee</th>
                                                        <th className="px-6 py-4 text-xs font-bold text-[#4c6c9a] uppercase tracking-wider">Department</th>
                                                        <th className="px-6 py-4 text-xs font-bold text-[#4c6c9a] uppercase tracking-wider">Check-in</th>
                                                        <th className="px-6 py-4 text-xs font-bold text-[#4c6c9a] uppercase tracking-wider">Status</th>
                                                        <th className="px-6 py-4 text-xs font-bold text-[#4c6c9a] uppercase tracking-wider text-right">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-[#e7ecf3] dark:divide-slate-700">
                                                    {paginatedRecords.length === 0 ? (
                                                        <tr>
                                                            <td colSpan="5" className="px-6 py-8 text-center text-[#4c6c9a]">
                                                                No employees found for selected department
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        paginatedRecords.map((record) => (
                                                            <tr 
                                                                key={record.id} 
                                                                onClick={() => navigate(`/attendance/history/${record.id}`)}
                                                                className="hover:bg-primary/5 transition-colors cursor-pointer">
                                                                <td className="px-6 py-4">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="size-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                                                                            {record.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-sm font-bold text-[#0d131b] dark:text-slate-100">{record.name}</p>
                                                                            <p className="text-xs text-[#4c6c9a] dark:text-slate-400">{record.empId}</p>
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4 text-sm text-[#4c6c9a] dark:text-slate-400">
                                                                    {record.department}
                                                                </td>
                                                                <td className="px-6 py-4 text-sm text-[#4c6c9a] dark:text-slate-400">
                                                                    {record.checkIn || '—'}
                                                                </td>
                                                                <td className="px-6 py-4">
                                                                    <div className="flex bg-[#e7ecf3] dark:bg-slate-700 p-1 rounded-lg w-fit gap-1">
                                                                        <button 
                                                                            onClick={(e) => { e.stopPropagation(); handleStatusChange(record.id, 'Present'); }}
                                                                            disabled={savingId === record.id}
                                                                            className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${
                                                                                record.status === 'Present'
                                                                                    ? 'bg-white dark:bg-slate-600 text-primary shadow-sm'
                                                                                    : 'text-[#4c6c9a] dark:text-slate-400 hover:text-primary'
                                                                            } ${savingId === record.id ? 'opacity-50 cursor-wait' : ''} disabled:opacity-50 disabled:cursor-not-allowed`}>
                                                                            {savingId === record.id && (
                                                                                <span className="animate-spin text-lg">⏳</span>
                                                                            )}
                                                                            Present
                                                                        </button>
                                                                        <button 
                                                                            onClick={(e) => { e.stopPropagation(); handleStatusChange(record.id, 'Absent'); }}
                                                                            disabled={savingId === record.id}
                                                                            className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${
                                                                                record.status === 'Absent'
                                                                                    ? 'bg-white dark:bg-slate-600 text-[#e73908] shadow-sm'
                                                                                    : 'text-[#4c6c9a] dark:text-slate-400 hover:text-primary'
                                                                            } ${savingId === record.id ? 'opacity-50 cursor-wait' : ''} disabled:opacity-50 disabled:cursor-not-allowed`}>
                                                                            {savingId === record.id && (
                                                                                <span className="animate-spin text-lg">⏳</span>
                                                                            )}
                                                                            Absent
                                                                        </button>
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4 text-right">
                                                                    <div className="flex gap-2 justify-end">
                                                                        <Link to={`/attendance/history/${record.id}`} onClick={(e) => e.stopPropagation()} className="text-primary hover:text-primary/90 transition-colors" title="View attendance history">
                                                                            <span className="material-symbols-outlined !text-lg">history</span>
                                                                        </Link>
                                                                        <button onClick={(e) => e.stopPropagation()} className="text-[#4c6c9a] hover:text-primary transition-colors" title="Edit notes">
                                                                            <span className="material-symbols-outlined !text-lg">edit_note</span>
                                                                        </button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))
                                                    )}
                                                </tbody>
                                            </table>
                                        )}
                                    </div>
                                    {!loading && !error && totalPages > 0 && (
                                        <Pagination 
                                            currentPage={currentPage}
                                            totalPages={totalPages}
                                            onPageChange={handlePageChange}
                                            itemsPerPage={itemsPerPage}
                                            totalItems={filteredRecords.length}
                                        />
                                    )}
                                </div>
                            </section>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
}
