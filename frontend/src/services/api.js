// src/services/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';


// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor - Add token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle token expiration
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // If error is 401 (Unauthorized) and not already retried
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/login')) {
      originalRequest._retry = true;
      
      // Clear local storage and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('username');
      localStorage.removeItem('userId');
      
      // Redirect to login page
      window.location.href = '/login';
      return Promise.reject(error);
    }
    
    // Handle other errors
    if (error.response?.status === 403) {
      console.error('Access forbidden. You don\'t have permission for this action.');
    }
    
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  logout: () => {
    localStorage.clear();
    delete api.defaults.headers.common['Authorization'];
  },
};

// Admin APIs
export const adminAPI = {

  // Add to adminAPI object in api.js
getAllRooms: () => api.get('/admin/rooms'),
getRoomsByFloor: (floorId) => api.get(`/admin/rooms/floor/${floorId}`),

// Add to wardenAPI object
getPendingLeaves: () => api.get('/warden/leaves/pending'),
getStudentAttendance: (studentId) => api.get(`/warden/attendance/student/${studentId}`),
getFloorStudents: () => api.get('/warden/students'),
  // Add to adminAPI object

// Warden Management
getWardenById: (id) => api.get(`/admin/wardens/${id}`),
updateWarden: (id, data) => api.put(`/admin/wardens/${id}`, data),
deleteWarden: (id) => api.delete(`/admin/wardens/${id}`),
getWardenAssignedFloors: (id) => api.get(`/admin/wardens/${id}/assigned-floors`),
getUnassignedWardens: () => api.get('/admin/wardens/unassigned'),

// Floors
getAllFloors: () => api.get('/admin/floors'),

  // Room Management (Bulk)
bulkCreateRooms: (data) => api.post('/admin/rooms/bulk', data),
getRoomsByFloor: (floorId) => api.get(`/admin/rooms/floor/${floorId}`),

// Hostel Details
getHostelById: (id) => api.get(`/admin/hostels/${id}`),
getAllHostelsWithDetails: () => api.get('/admin/hostels/with-details'),

// Fee Management
getAllFees: () => api.get('/admin/fees'),
getFeesByStudent: (studentId) => api.get(`/admin/fees/student/${studentId}`),

// Mess Menu
getMessMenu: () => api.get('/admin/mess-menu'),
getMessMenuWeekly: () => api.get('/admin/mess-menu/weekly'),

  // Hostel Management
  createHostel: (data) => api.post('/admin/hostels', data),
  getAllHostels: () => api.get('/admin/hostels'),
  addFloor: (hostelId, data) => api.post(`/admin/hostels/${hostelId}/floors`, data),
  
  // Warden Management
  createWarden: (data) => api.post('/admin/wardens', data),
  getAllWardens: () => api.get('/admin/wardens'),
  assignWardenToFloor: (data) => api.post('/admin/wardens/assign-floor', data),
  
  // Student Management
  getAllStudents: () => api.get('/admin/students'),
  addStudentByAdmin: (data) => api.post('/admin/students', data),
  
  // Fee Management
  getFeeStatistics: () => api.get('/admin/fees/statistics'),
  getStudentFees: (studentId) => api.get(`/admin/fees/student/${studentId}`),
  getPendingFees: (params) => api.get('/admin/fees/pending', { params }),
  getCollectedFees: (params) => api.get('/admin/fees/collected', { params }),
  markFeeAsPaid: (feeId, transactionId, paymentDate) => 
    api.put(`/admin/fees/${feeId}/mark-paid`, null, { params: { transactionId, paymentDate } }),
  updateMonthlyRate: (month, year, amount) => 
    api.post('/admin/fees/monthly-rate', null, { params: { month, year, amount } }),
  getMonthlyRate: (month, year) => api.get(`/admin/fees/monthly-rate/${month}/${year}`),
  calculateStudentFees: (studentId, month, year) => 
    api.get(`/admin/fees/student/${studentId}/calculate`, { params: { month, year } }),
  bulkCalculateFees: (month, year, data) => 
    api.post('/admin/fees/bulk-calculate', data, { params: { month, year } }),
  getFeeReport: (params) => api.get('/admin/fees/report', { params, responseType: 'blob' }),
  generateReceipt: (feeId) => api.get(`/admin/fees/receipt/${feeId}`, { responseType: 'blob' }),
  
  // Room Management
  createRoom: (data) => api.post('/admin/rooms', data),
  getAvailableRooms: () => api.get('/admin/rooms/available'),
  
  // Reports
  downloadAttendanceReport: (data) => api.post('/admin/reports/attendance', data, {
    responseType: 'blob',
  }),
  
  // Mess Menu
  getWeeklyMenu: () => api.get('/admin/mess-menu'),
  updateMessMenu: (data) => api.post('/admin/mess-menu/update', data),
};

// Warden APIs
export const wardenAPI = {
  // Profile & Dashboard
  getProfile: () => api.get('/warden/profile'),
  getDashboardStats: () => api.get('/warden/dashboard'),
  changePassword: (data) => api.post('/warden/change-password', data),

  // Student Management
  getMyStudents: () => api.get('/warden/students'),
  getStudentDetails: (id) => api.get(`/warden/students/${id}`),
  searchStudents: (query) => api.get('/warden/students/search', { params: { query } }),

  // Attendance
  markAttendance: (data) => api.post('/warden/attendance/mark', data),
  markBulkAttendance: (data) => api.post('/warden/attendance/bulk', data),
  getTodayAttendance: () => api.get('/warden/attendance/today'),
  getAttendanceByDate: (date) => api.get(`/warden/attendance/date/${date}`),
  getStudentAttendance: (studentId) => api.get(`/warden/attendance/student/${studentId}`),
  downloadAttendanceReport: (params) => api.get('/warden/attendance/report', { 
    params,
    responseType: 'blob' 
  }),

  // Room Management
  getMyRooms: () => api.get('/warden/rooms'),
  getAvailableRooms: () => api.get('/warden/rooms/available'),
  allocateRoom: (data) => api.post('/warden/rooms/allocate', data),
  vacateRoom: (studentId) => api.put(`/warden/rooms/vacate/${studentId}`),
  shiftRoom: (studentId, newRoomNumber) => api.put(`/warden/rooms/shift/${studentId}`, null, { params: { newRoomNumber } }),

  // Leave Management
  getPendingLeaves: () => api.get('/warden/leaves/pending'),
  getAllLeaves: (params) => api.get('/warden/leaves', { params }),
  approveLeave: (leaveId, remark) => api.post(`/warden/leaves/${leaveId}/approve`, { remark }),
  rejectLeave: (leaveId, remark) => api.post(`/warden/leaves/${leaveId}/reject`, { remark }),

  // OD Management
  markOD: (data) => api.post('/warden/od/mark', data),
  getODRecords: (params) => api.get('/warden/od/students', { params }),

  // Fees
  getFeesByWarden: () => api.get('/warden/fees/students'),
  getFeeReport: () => api.get('/warden/fees/report', { responseType: 'blob' }),
  downloadFeeReceipt: (id) => api.get(`/warden/fees/receipt/${id}`, { responseType: 'blob' }),

  // Mess Menu
  getTodayMessMenu: () => api.get('/warden/mess-menu/today'),
  getWeeklyMessMenu: () => api.get('/warden/mess-menu/weekly'),
  
  // Statistics
  getRoomStats: () => api.get('/warden/stats/rooms'),
  getAttendanceStats: (month, year) => api.get('/warden/stats/attendance', { params: { month, year } }),
};

// Student APIs
export const studentAPI = {
  // Registration
  register: (data) => api.post('/public/register-student', data),
  
  // Profile
  getProfile: () => api.get('/student/profile'),
  
  // Attendance
  getMyAttendance: () => api.get('/student/attendance'),
  
  // Fees
  getMyFees: () => api.get('/student/fees'),
  getPendingFees: () => api.get('/student/fees/pending'),
  payFee: (data) => api.post('/student/fees/pay', data),
  
  // Mess Menu
  getMessMenu: () => api.get('/student/mess-menu'),
  
  // Leave
  getLeaveApplications: () => api.get('/student/leaves'),
  applyLeave: (data) => api.post('/student/leaves/apply', data),

  // OD Records
  getODRecords: () => api.get('/student/od-records'),
  
  downloadAttendanceReport: (month, year) => api.get('/student/attendance/report', { 
    params: { month, year },
    responseType: 'blob' 
  }),
  downloadReceipt: (feeId) => api.get(`/student/fees/receipt/${feeId}`, { responseType: 'blob' }),
  changePassword: (data) => api.post('/student/change-password', data),
};

// Public APIs
export const publicAPI = {
  registerStudent: (data) => api.post('/public/register-student', data),
};


export default api;