import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaSave, FaPlus, FaTrash, FaUtensils } from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminMessMenuManagement = () => {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingDay, setEditingDay] = useState(null);

  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  const meals = ['breakfast', 'lunch', 'dinner', 'eveningSnacks'];

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const response = await adminAPI.getWeeklyMenu();
      const menuData = response.data || [];
      
      // Ensure all days are present
      const completeMenu = days.map(day => {
        const existingDay = menuData.find(m => m.dayOfWeek === day);
        return existingDay || {
          dayOfWeek: day,
          breakfast: '',
          lunch: '',
          dinner: '',
          eveningSnacks: ''
        };
      });
      setMenu(completeMenu);
    } catch (error) {
      console.error('Failed to fetch menu:', error);
      toast.error('Failed to fetch menu');
    } finally {
      setLoading(false);
    }
  };

  const updateMenu = (day, meal, value) => {
    setMenu(prev => prev.map(item =>
      item.dayOfWeek === day ? { ...item, [meal]: value } : item
    ));
  };

  const saveMenu = async () => {
    try {
      await adminAPI.updateMessMenu(menu);
      toast.success('Menu updated successfully');
      setEditingDay(null);
    } catch (error) {
      toast.error('Failed to save menu');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Mess Menu Management</h1>
          <p className="text-gray-500 mt-1">Update weekly mess menu for boys and girls</p>
        </motion.div>
        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={saveMenu}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
        >
          <FaSave /> Save Menu
        </motion.button>
      </div>

      {/* Menu Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Day</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Breakfast</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lunch</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dinner</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Evening Snacks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {menu.map((day) => (
                <tr key={day.dayOfWeek} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{day.dayOfWeek}</td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={day.breakfast}
                      onChange={(e) => updateMenu(day.dayOfWeek, 'breakfast', e.target.value)}
                      placeholder="e.g., Idli, Sambar, Chutney"
                      className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={day.lunch}
                      onChange={(e) => updateMenu(day.dayOfWeek, 'lunch', e.target.value)}
                      placeholder="e.g., Rice, Sambar, Curry"
                      className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={day.dinner}
                      onChange={(e) => updateMenu(day.dayOfWeek, 'dinner', e.target.value)}
                      placeholder="e.g., Chapati, Paneer, Dal"
                      className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={day.eveningSnacks}
                      onChange={(e) => updateMenu(day.dayOfWeek, 'eveningSnacks', e.target.value)}
                      placeholder="e.g., Tea, Biscuits"
                      className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
           </table>
        </div>
      </div>

      {/* Mess Timings Info */}
      <div className="mt-6 bg-blue-50 rounded-xl p-4">
        <h3 className="font-semibold text-blue-800 mb-2">Mess Timings</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div><span className="font-medium">Breakfast:</span> 8:00 - 9:15 AM</div>
          <div><span className="font-medium">Lunch (1st/2nd):</span> 12:00 - 1:00 PM</div>
          <div><span className="font-medium">Lunch (3rd/4th):</span> 1:00 - 2:00 PM</div>
          <div><span className="font-medium">Dinner:</span> 7:00 - 8:30 PM</div>
        </div>
      </div>
    </div>
  );
};

export default AdminMessMenuManagement;