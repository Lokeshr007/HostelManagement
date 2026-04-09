import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';

// Student Components
import StudentOverview from './pages/student/StudentOverview';
import StudentAttendance from './pages/student/StudentAttendance';
import StudentLeave from './pages/student/StudentLeaveApplications';
import StudentFees from './pages/student/StudentFees';
import StudentMessMenu from './pages/student/StudentMessMenu';
import StudentProfile from './pages/student/StudentProfile';
import StudentODRecords from './pages/student/StudentODRecords';

// Warden Components
import WardenDashboard from './pages/warden/WardenDashboard';
import WardenOverview from './pages/warden/WardenOverview';
import WardenStudentManagement from './pages/warden/WardenStudentManagement';
import WardenAttendanceManagement from './pages/warden/WardenAttendanceManagement';
import WardenRoomManagement from './pages/warden/WardenRoomManagement';
import WardenLeaveRequests from './pages/warden/WardenLeaveRequests';
import WardenFeeStatus from './pages/warden/WardenFeeStatus';
import WardenMessMenu from './pages/warden/WardenMessMenu';
import ODManagement from './pages/warden/ODManagement';

// Admin Components
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOverview from './pages/admin/AdminOverview';
import AdminHostelManagement from './pages/admin/AdminHostelManagement';
import AdminWardenManagement from './pages/admin/AdminWardenManagement';
import AdminStudentManagement from './pages/admin/AdminStudentManagement';
import AdminRoomManagement from './pages/admin/AdminRoomManagement';
import AdminMessMenuManagement from './pages/admin/AdminMessMenuManagement';
import AdminFeeManagement from './pages/admin/AdminFeeManagement';
import AdminReportsPage from './pages/admin/AdminReportsPage';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      {/* Student Routes */}
      <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
      <Route path="/student/dashboard" element={
        <ProtectedRoute allowedRoles={['STUDENT']}>
          <StudentDashboard>
            <StudentOverview />
          </StudentDashboard>
        </ProtectedRoute>
      } />
      <Route path="/student/profile" element={
        <ProtectedRoute allowedRoles={['STUDENT']}>
          <StudentDashboard>
            <StudentProfile />
          </StudentDashboard>
        </ProtectedRoute>
      } />
      <Route path="/student/attendance" element={
        <ProtectedRoute allowedRoles={['STUDENT']}>
          <StudentDashboard>
            <StudentAttendance />
          </StudentDashboard>
        </ProtectedRoute>
      } />
      <Route path="/student/fees" element={
        <ProtectedRoute allowedRoles={['STUDENT']}>
          <StudentDashboard>
            <StudentFees />
          </StudentDashboard>
        </ProtectedRoute>
      } />
      <Route path="/student/mess-menu" element={
        <ProtectedRoute allowedRoles={['STUDENT']}>
          <StudentDashboard>
            <StudentMessMenu />
          </StudentDashboard>
        </ProtectedRoute>
      } />
      <Route path="/student/leaves" element={
        <ProtectedRoute allowedRoles={['STUDENT']}>
          <StudentDashboard>
            <StudentLeave />
          </StudentDashboard>
        </ProtectedRoute>
      } />
      <Route path="/student/od" element={
        <ProtectedRoute allowedRoles={['STUDENT']}>
          <StudentDashboard>
            <StudentODRecords />
          </StudentDashboard>
        </ProtectedRoute>
      } />
      
      {/* Warden Routes */}
      <Route path="/warden" element={<Navigate to="/warden/dashboard" replace />} />
      <Route path="/warden/dashboard" element={
        <ProtectedRoute allowedRoles={['WARDEN']}>
          <WardenDashboard>
            <WardenOverview />
          </WardenDashboard>
        </ProtectedRoute>
      } />
      <Route path="/warden/students" element={
        <ProtectedRoute allowedRoles={['WARDEN']}>
          <WardenDashboard>
            <WardenStudentManagement />
          </WardenDashboard>
        </ProtectedRoute>
      } />
      <Route path="/warden/attendance" element={
        <ProtectedRoute allowedRoles={['WARDEN']}>
          <WardenDashboard>
            <WardenAttendanceManagement />
          </WardenDashboard>
        </ProtectedRoute>
      } />
      <Route path="/warden/rooms" element={
        <ProtectedRoute allowedRoles={['WARDEN']}>
          <WardenDashboard>
            <WardenRoomManagement />
          </WardenDashboard>
        </ProtectedRoute>
      } />
      <Route path="/warden/leaves" element={
        <ProtectedRoute allowedRoles={['WARDEN']}>
          <WardenDashboard>
            <WardenLeaveRequests />
          </WardenDashboard>
        </ProtectedRoute>
      } />
      <Route path="/warden/fees" element={
        <ProtectedRoute allowedRoles={['WARDEN']}>
          <WardenDashboard>
            <WardenFeeStatus />
          </WardenDashboard>
        </ProtectedRoute>
      } />
      <Route path="/warden/mess-menu" element={
        <ProtectedRoute allowedRoles={['WARDEN']}>
          <WardenDashboard>
            <WardenMessMenu />
          </WardenDashboard>
        </ProtectedRoute>
      } />
      <Route path="/warden/od" element={
        <ProtectedRoute allowedRoles={['WARDEN']}>
          <WardenDashboard>
            <ODManagement />
          </WardenDashboard>
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/admin/dashboard" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminDashboard>
            <AdminOverview />
          </AdminDashboard>
        </ProtectedRoute>
      } />
      <Route path="/admin/hostels" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminDashboard>
            <AdminHostelManagement />
          </AdminDashboard>
        </ProtectedRoute>
      } />
      <Route path="/admin/wardens" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminDashboard>
            <AdminWardenManagement />
          </AdminDashboard>
        </ProtectedRoute>
      } />
      <Route path="/admin/students" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminDashboard>
            <AdminStudentManagement />
          </AdminDashboard>
        </ProtectedRoute>
      } />
      <Route path="/admin/rooms" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminDashboard>
            <AdminRoomManagement />
          </AdminDashboard>
        </ProtectedRoute>
      } />
      <Route path="/admin/mess-menu" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminDashboard>
            <AdminMessMenuManagement />
          </AdminDashboard>
        </ProtectedRoute>
      } />
      <Route path="/admin/fees" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminDashboard>
            <AdminFeeManagement />
          </AdminDashboard>
        </ProtectedRoute>
      } />
      <Route path="/admin/reports" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminDashboard>
            <AdminReportsPage />
          </AdminDashboard>
        </ProtectedRoute>
      } />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;