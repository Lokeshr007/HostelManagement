import React, { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaTachometerAlt, 
  FaUser, 
  FaCalendarCheck, 
  FaMoneyBillWave,
  FaUtensils,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaBell,
  FaUserCircle,
  FaEnvelope,
  FaHome,
  FaHistory
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { studentAPI } from '../services/api';
import toast from 'react-hot-toast';

const StudentDashboard = ({ children }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [studentInfo, setStudentInfo] = useState({
    name: '',
    rollNumber: '',
    hostel: '',
    roomNumber: ''
  });

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchStudentInfo();
  }, []);

  const fetchStudentInfo = async () => {
    try {
      const response = await studentAPI.getProfile();
      setStudentInfo({
        name: response.data?.fullName || user?.username || 'Student',
        rollNumber: response.data?.rollNumber || '',
        hostel: response.data?.hostelName || 'Not Allocated',
        roomNumber: response.data?.roomNumber || 'Not Allocated'
      });
    } catch (error) {
      setStudentInfo({
        name: localStorage.getItem('username') || 'Student',
        rollNumber: localStorage.getItem('rollNumber') || '',
        hostel: localStorage.getItem('studentHostel') || 'Not Allocated',
        roomNumber: localStorage.getItem('studentRoom') || 'Not Allocated'
      });
    }
  };

  const menuItems = [
    { path: '/student/dashboard', name: 'Overview', icon: <FaTachometerAlt /> },
    { path: '/student/profile', name: 'My Profile', icon: <FaUser /> },
    { path: '/student/attendance', name: 'Attendance', icon: <FaCalendarCheck /> },
    { path: '/student/fees', name: 'Fee Status', icon: <FaMoneyBillWave /> },
    { path: '/student/mess-menu', name: 'Mess Menu', icon: <FaUtensils /> },
    { path: '/student/leaves', name: 'Leave Application', icon: <FaEnvelope /> },
    { path: '/student/od', name: 'OD Records', icon: <FaHistory /> },
  ];

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white shadow-lg z-50 px-4 py-3 flex justify-between items-center">
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-700">
          {mobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
        </button>
        <h1 className="font-bold text-lg text-blue-800">Student Portal</h1>
        <button onClick={handleLogout} className="text-red-500">
          <FaSignOutAlt size={20} />
        </button>
      </div>

      {/* Sidebar */}
      <div className={`fixed top-0 left-0 h-full bg-gradient-to-b from-blue-800 to-indigo-900 text-white transition-all duration-300 z-40
        ${sidebarOpen ? 'w-64' : 'w-20'} 
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        
        {/* Logo */}
        <div className={`p-5 border-b border-white/20 flex items-center ${sidebarOpen ? 'justify-start' : 'justify-center'}`}>
          {sidebarOpen ? (
            <div>
              <h1 className="text-xl font-bold">Student Portal</h1>
              <p className="text-xs text-white/70">ESEC Hostel</p>
            </div>
          ) : (
            <h1 className="text-2xl font-bold">S</h1>
          )}
        </div>

        {/* Student Info */}
        {sidebarOpen && (
          <div className="px-5 py-4 border-b border-white/20">
            <p className="text-sm font-medium">{studentInfo.name}</p>
            <p className="text-xs text-white/60">Roll: {studentInfo.rollNumber}</p>
            <p className="text-xs text-white/60">Room: {studentInfo.roomNumber}</p>
          </div>
        )}

        {/* Navigation */}
        <nav className="mt-4">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-4 px-5 py-3 hover:bg-white/10 transition group relative
                ${location.pathname === item.path ? 'bg-white/20 border-l-4 border-orange-400' : ''}`}
            >
              <span className="text-xl">{item.icon}</span>
              {sidebarOpen && <span>{item.name}</span>}
              {!sidebarOpen && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-sm rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap z-50">
                  {item.name}
                </div>
              )}
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="absolute bottom-8 w-full px-5">
          <button
            onClick={handleLogout}
            className={`flex items-center gap-4 w-full py-3 hover:bg-white/10 rounded-lg transition ${sidebarOpen ? 'justify-start' : 'justify-center'}`}
          >
            <FaSignOutAlt className="text-xl" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'md:ml-64' : 'md:ml-20'} pt-16 md:pt-0`}>
        {/* Top Bar */}
        <div className="bg-white shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-30">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className="hidden md:block text-gray-600 hover:text-gray-800"
          >
            <FaBars size={20} />
          </button>
          <div className="flex items-center gap-4">
            <button className="text-gray-500 hover:text-gray-700 relative">
              <FaBell size={20} />
            </button>
            <div className="flex items-center gap-2">
              <FaUserCircle size={32} className="text-gray-500" />
              <div className="hidden md:block">
                <p className="text-sm font-semibold">{studentInfo.name}</p>
                <p className="text-xs text-gray-500">Student</p>
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;