import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUtensils, FaSun, FaMoon, FaCoffee, FaSyncAlt } from 'react-icons/fa';
import { studentAPI } from '../../services/api';
import toast from 'react-hot-toast';

const StudentMessMenu = () => {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);

  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    setLoading(true);
    try {
      const response = await studentAPI.getMessMenu();
      const menuData = response.data || [];
      const menuObject = {};
      menuData.forEach(item => {
        menuObject[item.dayOfWeek] = {
          breakfast: item.breakfast,
          lunch: item.lunch,
          dinner: item.dinner,
          snacks: item.eveningSnacks
        };
      });
      setMenu(menuObject);
    } catch (error) {
      console.error('Failed to fetch menu:', error);
      toast.error('Failed to load mess menu');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center p-20 text-green-600"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-end mb-10">
        <div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-black text-gray-900 tracking-tight"
          >
            Weekly Mess Menu
          </motion.h1>
          <p className="mt-2 text-gray-500 font-medium">Delicious healthy meals planned for you</p>
        </div>
        <button 
          onClick={fetchMenu}
          className="p-3 bg-white border border-gray-100 text-gray-400 rounded-2xl hover:text-green-600 hover:border-green-100 transition-all shadow-sm active:scale-95"
        >
          <FaSyncAlt />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {days.map((day, index) => (
          <motion.div
            key={day}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 hover:shadow-xl hover:border-green-100 transition-all group"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-extrabold text-gray-900 tracking-tighter">{day}</h2>
              <div className="w-8 h-1 bg-green-500 rounded-full group-hover:w-16 transition-all duration-500"></div>
            </div>

            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
                  <FaSun size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Breakfast</p>
                  <p className="text-gray-900 font-bold text-sm leading-snug">{menu[day]?.breakfast || 'To be updated'}</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-green-50 text-green-500 flex items-center justify-center shrink-0">
                  <FaUtensils size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Lunch</p>
                  <p className="text-gray-900 font-bold text-sm leading-snug">{menu[day]?.lunch || 'To be updated'}</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
                  <FaMoon size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Dinner</p>
                  <p className="text-gray-900 font-bold text-sm leading-snug">{menu[day]?.dinner || 'To be updated'}</p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default StudentMessMenu;
