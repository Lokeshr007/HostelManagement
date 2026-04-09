import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaBuilding, 
  FaUserShield, 
  FaUsers, 
  FaBed, 
  FaRupeeSign,
  FaCheckCircle,
  FaClock,
  FaChartLine
} from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminOverview = () => {
  const [stats, setStats] = useState({
    totalHostels: 0,
    totalWardens: 0,
    totalStudents: 0,
    totalRooms: 0,
    availableRooms: 0,
    totalFeesCollected: 0,
    pendingFees: 0,
    monthlyAttendance: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentStudents, setRecentStudents] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [hostels, setHostels] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch real data from APIs
      const [hostelsRes, wardensRes, studentsRes, roomsRes] = await Promise.all([
        adminAPI.getAllHostels(),
        adminAPI.getAllWardens(),
        adminAPI.getAllStudents(),
        adminAPI.getAvailableRooms()
      ]);
      
      const hostelsData = hostelsRes.data || [];
      const studentsData = studentsRes.data || [];
      const wardensData = wardensRes.data || [];
      const roomsData = roomsRes.data || [];
      
      // Calculate real stats
      const totalRooms = roomsData.length;
      const availableRooms = roomsData.filter(r => r.status === 'AVAILABLE').length;
      
      setStats({
        totalHostels: hostelsData.length,
        totalWardens: wardensData.length,
        totalStudents: studentsData.length,
        totalRooms: totalRooms,
        availableRooms: availableRooms,
        totalFeesCollected: 0, // Will come from fee API
        pendingFees: 0,
        monthlyAttendance: 0
      });
      
      setHostels(hostelsData);
      setRecentStudents(studentsData.slice(0, 5));
      
      // Generate real recent activities from data
      const activities = [];
      if (studentsData.length > 0) {
        activities.push({
          id: 1,
          action: 'New student registered',
          user: studentsData[studentsData.length - 1]?.fullName || 'New Student',
          time: 'Today',
          icon: <FaUsers className="text-green-500" />
        });
      }
      if (wardensData.length > 0) {
        activities.push({
          id: 2,
          action: 'Warden assigned',
          user: wardensData[wardensData.length - 1]?.fullName || 'New Warden',
          time: 'Today',
          icon: <FaUserShield className="text-blue-500" />
        });
      }
      if (hostelsData.length > 0) {
        activities.push({
          id: 3,
          action: 'Hostel created',
          user: hostelsData[hostelsData.length - 1]?.name || 'New Hostel',
          time: 'Today',
          icon: <FaBuilding className="text-purple-500" />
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

  const statCards = [
    { title: 'Total Hostels', value: stats.totalHostels, icon: <FaBuilding />, color: 'bg-blue-500' },
    { title: 'Total Wardens', value: stats.totalWardens, icon: <FaUserShield />, color: 'bg-green-500' },
    { title: 'Total Students', value: stats.totalStudents, icon: <FaUsers />, color: 'bg-purple-500' },
    { title: 'Total Rooms', value: stats.totalRooms, icon: <FaBed />, color: 'bg-orange-500' },
    { title: 'Available Rooms', value: stats.availableRooms, icon: <FaBed />, color: 'bg-teal-500' },
    { title: 'Monthly Attendance', value: `${stats.monthlyAttendance}%`, icon: <FaChartLine />, color: 'bg-indigo-500' },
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
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">Welcome back, Administrator! Here's what's happening today.</p>
      </motion.div>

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

      {/* Hostels Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Hostels List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-xl shadow-md overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800">Hostels Overview</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {hostels.map((hostel) => (
              <div key={hostel.id} className="px-6 py-4 flex justify-between items-center hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900">{hostel.name}</p>
                  <p className="text-sm text-gray-500">{hostel.gender} Hostel • {hostel.totalFloors} Floors</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${hostel.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {hostel.active ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
            {hostels.length === 0 && (
              <div className="px-6 py-8 text-center text-gray-500">
                No hostels found. Create your first hostel.
              </div>
            )}
          </div>
        </motion.div>

        {/* Recent Students */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-xl shadow-md overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800">Recently Registered Students</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {recentStudents.map((student) => (
              <div key={student.id} className="px-6 py-4 hover:bg-gray-50">
                <p className="font-medium text-gray-900">{student.fullName}</p>
                <p className="text-sm text-gray-500">{student.rollNumber} • {student.department} • {student.year} Year</p>
              </div>
            ))}
            {recentStudents.length === 0 && (
              <div className="px-6 py-8 text-center text-gray-500">
                No students registered yet.
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Recent Activities */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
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
                <p className="text-xs text-gray-500">by {activity.user}</p>
              </div>
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <FaClock size={10} />
                <span>{activity.time}</span>
              </div>
            </div>
          ))}
          {recentActivities.length === 0 && (
            <div className="px-6 py-8 text-center text-gray-500">
              No recent activities.
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default AdminOverview;