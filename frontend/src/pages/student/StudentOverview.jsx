import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaUser, 
  FaCalendarCheck, 
  FaMoneyBillWave, 
  FaUtensils,
  FaBed,
  FaChartLine,
  FaClock,
  FaEnvelope
} from 'react-icons/fa';
import { studentAPI } from '../../services/api';
import toast from 'react-hot-toast';

const StudentOverview = () => {
  const [stats, setStats] = useState({
    attendancePercentage: 0,
    pendingFees: 0,
    totalFees: 0,
    totalDaysPresent: 0,
    totalDays: 0,
    pendingLeaves: 0
  });
  const [loading, setLoading] = useState(true);
  const [studentInfo, setStudentInfo] = useState({
    name: '',
    rollNumber: '',
    department: '',
    year: '',
    roomNumber: '',
    hostelName: ''
  });
  const [todayMenu, setTodayMenu] = useState(null);
  const [recentAttendance, setRecentAttendance] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch student profile
      const profileRes = await studentAPI.getProfile();
      const profile = profileRes.data || {};
      setStudentInfo({
        name: profile.fullName || '',
        rollNumber: profile.rollNumber || '',
        department: profile.department || '',
        year: profile.year || '',
        roomNumber: profile.roomNumber || 'Not Allocated',
        hostelName: profile.hostelName || 'Not Allocated'
      });

      // Fetch attendance
      const attendanceRes = await studentAPI.getMyAttendance();
      const attendanceData = attendanceRes.data || [];
      const totalDays = attendanceData.length;
      const presentDays = attendanceData.filter(a => a.present).length;
      const attendancePercentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

      // Fetch fees
      const feesRes = await studentAPI.getMyFees();
      const feesData = feesRes.data || [];
      const pendingFees = feesData.filter(f => !f.paid).reduce((sum, f) => sum + f.amount, 0);
      const totalFees = feesData.reduce((sum, f) => sum + f.amount, 0);

      // Fetch pending leaves
      const leavesRes = await studentAPI.getLeaveApplications();
      const pendingLeaves = (leavesRes.data || []).filter(l => l.status === 'PENDING').length;

      // Fetch today's mess menu
      const menuRes = await studentAPI.getMessMenu();
      const menus = menuRes.data || [];
      const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
      const todayMenuData = menus.find(m => m.dayOfWeek === today);

      setStats({
        attendancePercentage: Math.round(attendancePercentage),
        pendingFees: pendingFees,
        totalFees: totalFees,
        totalDaysPresent: presentDays,
        totalDays: totalDays,
        pendingLeaves: pendingLeaves
      });

      setTodayMenu(todayMenuData);
      setRecentAttendance(attendanceData.slice(-5).reverse());

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: 'Attendance', value: `${stats.attendancePercentage}%`, icon: <FaChartLine />, color: 'bg-blue-500', subtitle: `${stats.totalDaysPresent}/${stats.totalDays} days` },
    { title: 'Pending Fees', value: `₹${stats.pendingFees.toLocaleString()}`, icon: <FaMoneyBillWave />, color: 'bg-red-500', subtitle: `Total: ₹${stats.totalFees.toLocaleString()}` },
    { title: 'Pending Leaves', value: stats.pendingLeaves, icon: <FaEnvelope />, color: 'bg-orange-500', subtitle: 'Awaiting approval' },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-800">Welcome, {studentInfo.name}!</h1>
        <p className="text-gray-500 mt-1">Here's your hostel dashboard overview</p>
      </motion.div>

      {/* Student Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <FaUser size={24} className="mb-2 opacity-80" />
          <p className="text-sm opacity-80">Roll Number</p>
          <p className="text-xl font-bold">{studentInfo.rollNumber}</p>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 text-white">
          <FaBed size={24} className="mb-2 opacity-80" />
          <p className="text-sm opacity-80">Room Number</p>
          <p className="text-xl font-bold">{studentInfo.roomNumber}</p>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <FaUser size={24} className="mb-2 opacity-80" />
          <p className="text-sm opacity-80">Department</p>
          <p className="text-xl font-bold">{studentInfo.department}</p>
        </div>
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-4 text-white">
          <FaCalendarCheck size={24} className="mb-2 opacity-80" />
          <p className="text-sm opacity-80">Year</p>
          <p className="text-xl font-bold">{studentInfo.year} Year</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {statCards.map((card, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm">{card.title}</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{card.value}</p>
                <p className="text-xs text-gray-400 mt-1">{card.subtitle}</p>
              </div>
              <div className={`${card.color} p-3 rounded-lg text-white`}>
                {card.icon}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Today's Menu & Recent Attendance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Mess Menu */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-xl shadow-md overflow-hidden"
        >
          <div className="bg-gradient-to-r from-orange-500 to-red-500 px-6 py-4 text-white">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <FaUtensils /> Today's Mess Menu
            </h2>
            <p className="text-sm opacity-90">{new Date().toLocaleDateString('en-US', { weekday: 'long' })}</p>
          </div>
          <div className="p-6">
            {todayMenu ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-gray-500">Breakfast</p>
                  <p className="text-gray-800">{todayMenu.breakfast || 'To be updated'}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500">Lunch</p>
                  <p className="text-gray-800">{todayMenu.lunch || 'To be updated'}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500">Dinner</p>
                  <p className="text-gray-800">{todayMenu.dinner || 'To be updated'}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500">Evening Snacks</p>
                  <p className="text-gray-800">{todayMenu.eveningSnacks || 'To be updated'}</p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">Menu not available yet</p>
            )}
            <Link to="/student/mess-menu" className="mt-4 inline-block text-blue-600 text-sm hover:underline">
              View Weekly Menu →
            </Link>
          </div>
        </motion.div>

        {/* Recent Attendance */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-xl shadow-md overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800">Recent Attendance</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {recentAttendance.map((record, index) => (
              <div key={index} className="px-6 py-3 flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600">{record.date}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  record.present ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {record.present ? 'Present' : 'Absent'}
                </span>
              </div>
            ))}
            {recentAttendance.length === 0 && (
              <div className="px-6 py-8 text-center text-gray-500">
                No attendance records yet
              </div>
            )}
          </div>
          <div className="px-6 py-3 bg-gray-50 text-center">
            <Link to="/student/attendance" className="text-blue-600 text-sm hover:underline">
              View Full Attendance →
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6"
      >
        <Link to="/student/attendance" className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 rounded-xl text-white text-center hover:shadow-lg transition">
          <FaCalendarCheck size={24} className="mx-auto mb-2" />
          <p className="font-semibold">View Attendance</p>
        </Link>
        <Link to="/student/fees" className="bg-gradient-to-r from-green-500 to-green-600 p-4 rounded-xl text-white text-center hover:shadow-lg transition">
          <FaMoneyBillWave size={24} className="mx-auto mb-2" />
          <p className="font-semibold">Check Fees</p>
        </Link>
        <Link to="/student/leaves" className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 rounded-xl text-white text-center hover:shadow-lg transition">
          <FaEnvelope size={24} className="mx-auto mb-2" />
          <p className="font-semibold">Apply Leave</p>
        </Link>
      </motion.div>
    </div>
  );
};

export default StudentOverview;