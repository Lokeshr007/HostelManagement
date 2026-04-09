import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaUsers, 
  FaUserCheck, 
  FaUserTimes, 
  FaEnvelope,
  FaBed,
  FaChartLine,
  FaClock,
  FaCalendarCheck,
  FaSyncAlt,
  FaClipboardList
} from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WardenOverview = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    pendingLeaves: 0,
    pendingODs: 0,
    totalRooms: 0,
    occupiedRooms: 0,
    vacantRooms: 0,
    attendancePercentage: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentActivities, setRecentActivities] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState([]);
  const [wardenInfo, setWardenInfo] = useState({
    hostelName: '',
    floorNumber: ''
  });

  useEffect(() => {
    // Get warden info from localStorage (set during login)
    setWardenInfo({
      hostelName: localStorage.getItem('wardenHostel') || 'Your Hostel',
      floorNumber: localStorage.getItem('assignedFloor') || 'Your Floor'
    });
    
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch dashboard stats from warden API
      const statsResponse = await wardenAPI.getDashboardStats();
      const dashboardStats = statsResponse.data || {};
      
      setStats({
        totalStudents: dashboardStats.totalStudents || 0,
        presentToday: dashboardStats.presentToday || 0,
        absentToday: dashboardStats.absentToday || 0,
        pendingLeaves: dashboardStats.pendingLeaves || 0,
        pendingODs: dashboardStats.pendingODs || 0,
        totalRooms: dashboardStats.totalRooms || 0,
        occupiedRooms: dashboardStats.occupiedRooms || 0,
        vacantRooms: dashboardStats.vacantRooms || 0,
        attendancePercentage: dashboardStats.attendancePercentage || 0
      });

      // Fetch today's attendance
      try {
        const attendanceResponse = await wardenAPI.getTodayAttendance();
        const attendanceData = attendanceResponse.data || [];
        setTodayAttendance(attendanceData.slice(0, 5));
      } catch (error) {
        console.error('Error fetching attendance:', error);
        setTodayAttendance([]);
      }

      // Generate recent activities
      const activities = [];
      if (stats.presentToday > 0) {
        activities.push({
          id: 1,
          action: `${stats.presentToday} students marked present today`,
          time: new Date().toLocaleTimeString(),
          icon: <FaUserCheck className="text-green-500" />
        });
      }
      if (stats.availableRooms > 0) {
        activities.push({
          id: 2,
          action: `${stats.availableRooms} rooms are available for allocation`,
          time: 'Today',
          icon: <FaBed className="text-blue-500" />
        });
      }
      if (dashboardStats.pendingLeaves > 0) {
        activities.push({
          id: 3,
          action: `${dashboardStats.pendingLeaves} pending leave requests`,
          time: 'Action Required',
          icon: <FaEnvelope className="text-orange-500" />
        });
      }
      if (dashboardStats.pendingODs > 0) {
        activities.push({
          id: 4,
          action: `${dashboardStats.pendingODs} pending OD applications`,
          time: 'Action Required',
          icon: <FaClipboardList className="text-purple-500" />
        });
      }
      setRecentActivities(activities);

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    fetchDashboardData();
    toast.success('Dashboard refreshed');
  };

  const statCards = [
    { title: 'Total Students', value: stats.totalStudents, icon: <FaUsers />, color: 'bg-blue-500' },
    { title: 'Present Today', value: stats.presentToday, icon: <FaUserCheck />, color: 'bg-green-500' },
    { title: 'Absent Today', value: stats.absentToday, icon: <FaUserTimes />, color: 'bg-red-500' },
    { title: 'Attendance %', value: `${stats.attendancePercentage}%`, icon: <FaChartLine />, color: 'bg-indigo-500' },
    { title: 'Total Rooms', value: stats.totalRooms, icon: <FaBed />, color: 'bg-gray-500' },
    { title: 'Occupied Rooms', value: stats.occupiedRooms, icon: <FaBed />, color: 'bg-purple-500' },
    { title: 'Vacant Rooms', value: stats.vacantRooms, icon: <FaBed />, color: 'bg-teal-500' },
    { title: 'Pending Leaves', value: stats.pendingLeaves, icon: <FaEnvelope />, color: 'bg-orange-500' },
    { title: 'Pending ODs', value: stats.pendingODs, icon: <FaClipboardList />, color: 'bg-amber-500' },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Warden Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Welcome back! Here's your floor summary for {wardenInfo.hostelName} - {wardenInfo.floorNumber}
          </p>
        </motion.div>
        <button
          onClick={refreshData}
          className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
        >
          <FaSyncAlt /> Refresh
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {statCards.map((card, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition cursor-pointer"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm">{card.title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{card.value}</p>
              </div>
              <div className={`${card.color} p-3 rounded-lg text-white`}>
                {card.icon}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Today's Attendance & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Today's Attendance */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-xl shadow-md overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-800">Today's Attendance</h2>
            <Link to="/warden/attendance" className="text-green-600 text-sm hover:underline">Mark Attendance →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Roll No</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {todayAttendance.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{student.studentName || student.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{student.rollNumber || student.rollNo}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        student.present ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {student.present ? 'Present' : 'Absent'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{student.time || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {todayAttendance.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No attendance records for today
            </div>
          )}
        </motion.div>

        {/* Recent Activities */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-xl shadow-md overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800">Recent Activities</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                  {activity.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
            {recentActivities.length === 0 && (
              <div className="px-6 py-8 text-center text-gray-500">
                No recent activities
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <Link to="/warden/attendance" className="bg-gradient-to-r from-green-500 to-green-600 p-4 rounded-xl text-white text-center hover:shadow-lg transition">
          <FaCalendarCheck size={24} className="mx-auto mb-2" />
          <p className="font-semibold">Mark Attendance</p>
        </Link>
        <Link to="/warden/rooms" className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 rounded-xl text-white text-center hover:shadow-lg transition">
          <FaBed size={24} className="mx-auto mb-2" />
          <p className="font-semibold">Allocate Room</p>
        </Link>
        <Link to="/warden/leaves" className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 rounded-xl text-white text-center hover:shadow-lg transition">
          <FaEnvelope size={24} className="mx-auto mb-2" />
          <p className="font-semibold">Approve Leaves</p>
        </Link>
        <Link to="/warden/students" className="bg-gradient-to-r from-purple-500 to-purple-600 p-4 rounded-xl text-white text-center hover:shadow-lg transition">
          <FaUsers size={24} className="mx-auto mb-2" />
          <p className="font-semibold">View Students</p>
        </Link>
      </motion.div>
    </div>
  );
};

export default WardenOverview;