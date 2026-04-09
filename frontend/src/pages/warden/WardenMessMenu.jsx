import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaUtensils, FaSun, FaMoon, FaCoffee, FaAppleAlt, FaClock, FaSyncAlt } from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WardenMessMenu = () => {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [todayMenu, setTodayMenu] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    setLoading(true);
    try {
      // Fetch real menu data from backend
      const response = await wardenAPI.getWeeklyMessMenu();
      const menuData = response.data || [];
      
      // Transform array data to object format for easy access
      const menuObject = {};
      menuData.forEach(item => {
        menuObject[item.dayOfWeek] = {
          breakfast: item.breakfast || 'Not specified',
          lunch: item.lunch || 'Not specified',
          dinner: item.dinner || 'Not specified',
          snacks: item.eveningSnacks || 'Not specified'
        };
      });
      
      // Fill missing days with default values
      days.forEach(day => {
        if (!menuObject[day]) {
          menuObject[day] = {
            breakfast: 'To be updated',
            lunch: 'To be updated',
            dinner: 'To be updated',
            snacks: 'To be updated'
          };
        }
      });
      
      setMenu(menuObject);
      
      // Get today's menu
      const today = new Date().getDay();
      const dayNames = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
      const todayName = dayNames[today];
      setTodayMenu(menuObject[todayName]);
      
      // Set last updated timestamp
      if (menuData.length > 0 && menuData[0].updatedAt) {
        setLastUpdated(new Date(menuData[0].updatedAt).toLocaleString());
      } else {
        setLastUpdated(new Date().toLocaleString());
      }
      
    } catch (error) {
      console.error('Failed to fetch menu:', error);
      toast.error('Failed to fetch mess menu');
      
      // Fallback to empty menu
      const emptyMenu = {};
      days.forEach(day => {
        emptyMenu[day] = {
          breakfast: 'Loading...',
          lunch: 'Loading...',
          dinner: 'Loading...',
          snacks: 'Loading...'
        };
      });
      setMenu(emptyMenu);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    fetchMenu();
    toast.success('Menu refreshed');
  };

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
          <h1 className="text-3xl font-bold text-gray-800">Mess Menu</h1>
          <p className="text-gray-500 mt-1">View today's and weekly mess menu (Read Only)</p>
        </motion.div>
        <button
          onClick={refreshData}
          className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
        >
          <FaSyncAlt /> Refresh
        </button>
      </div>

      {/* Last Updated Info */}
      {lastUpdated && (
        <div className="text-right text-xs text-gray-400 mb-2">
          Last updated: {lastUpdated}
        </div>
      )}

      {/* Today's Special */}
      {todayMenu && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-6 text-white mb-6"
        >
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <FaAppleAlt /> Today's Menu - {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm opacity-90">Breakfast</p>
              <p className="font-semibold">{todayMenu.breakfast}</p>
            </div>
            <div>
              <p className="text-sm opacity-90">Lunch</p>
              <p className="font-semibold">{todayMenu.lunch}</p>
            </div>
            <div>
              <p className="text-sm opacity-90">Dinner</p>
              <p className="font-semibold">{todayMenu.dinner}</p>
            </div>
            <div>
              <p className="text-sm opacity-90">Evening Snacks</p>
              <p className="font-semibold">{todayMenu.snacks}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Weekly Menu Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Day</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Breakfast</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lunch</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dinner</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Snacks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {days.map((day) => (
                <tr key={day} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{day}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{menu[day]?.breakfast || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{menu[day]?.lunch || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{menu[day]?.dinner || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{menu[day]?.snacks || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mess Timings */}
      <div className="mt-6 bg-blue-50 rounded-xl p-5 border border-blue-200">
        <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
          <FaClock /> Mess Timings
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          <div>
            <FaSun className="inline mr-2 text-orange-500" />
            <span className="font-medium">Breakfast:</span> 8:00 - 9:15 AM
          </div>
          <div>
            <FaUtensils className="inline mr-2 text-green-500" />
            <span className="font-medium">Lunch (1st/2nd Year):</span> 12:00 - 1:00 PM
          </div>
          <div>
            <FaUtensils className="inline mr-2 text-green-500" />
            <span className="font-medium">Lunch (3rd/4th Year):</span> 1:00 - 2:00 PM
          </div>
          <div>
            <FaMoon className="inline mr-2 text-blue-500" />
            <span className="font-medium">Dinner:</span> 7:00 - 8:30 PM
          </div>
        </div>
      </div>

      {/* Dietary Information */}
      <div className="mt-4 text-center text-xs text-gray-400">
        <p>* Menu is subject to change based on availability of ingredients</p>
        <p>* Special meals available on request for students with dietary restrictions</p>
      </div>
    </div>
  );
};

export default WardenMessMenu;