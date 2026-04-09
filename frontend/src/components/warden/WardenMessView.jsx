import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaUtensils, 
  FaCoffee, 
  FaSun, 
  FaMoon, 
  FaCalendarWeek, 
  FaChevronRight, 
  FaRegClock 
} from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WardenMessView = () => {
    const [menu, setMenu] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeDay, setActiveDay] = useState(new Date().toLocaleDateString('en-US', { weekday: 'Long' }));

    useEffect(() => {
        fetchMenu();
    }, []);

    const fetchMenu = async () => {
        setLoading(true);
        try {
            const res = await wardenAPI.getWeeklyMenu();
            setMenu(res.data);
        } catch (error) {
            toast.error('Failed to load mess schedule');
        } finally {
            setLoading(false);
        }
    };

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const currentDayMenu = menu.find(m => m.dayOfWeek === activeDay) || {};

    if (loading) return (
        <div className="flex justify-center items-center h-64 text-indigo-600">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-current"></div>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto space-y-12">
            <header className="flex flex-col md:flex-row justify-between items-center gap-8 bg-white p-10 rounded-[48px] shadow-sm border border-slate-100 overflow-hidden relative group">
                <div className="space-y-4">
                    <div className="flex items-center gap-3 bg-indigo-50 px-4 py-1.5 rounded-full text-[10px] font-black text-indigo-600 uppercase tracking-widest inline-flex shadow-sm">
                        <FaUtensils size={10} /> Dining Schedule
                    </div>
                    <h3 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">Student Mess Menu</h3>
                    <p className="text-slate-500 font-bold text-sm leading-relaxed max-w-sm">Weekly schedule for all meals served in the hostel facility.</p>
                </div>
                <div className="flex gap-2 p-1.5 bg-slate-100 rounded-3xl border border-slate-200 w-full md:w-auto overflow-x-auto no-scrollbar">
                    {days.map(day => (
                        <button 
                            key={day}
                            onClick={() => setActiveDay(day)}
                            className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                                activeDay === day 
                                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' 
                                : 'text-slate-500 hover:bg-slate-200'
                            }`}
                        >
                            {day.substring(0, 3)}
                        </button>
                    ))}
                </div>
            </header>

            <AnimatePresence mode="wait">
                <motion.div 
                    key={activeDay}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                >
                    {/* Breakfast */}
                    <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 p-10 hover:shadow-xl hover:shadow-amber-500/5 transition-all group overflow-hidden relative">
                         <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700 opacity-50"></div>
                         <div className="h-14 w-14 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-xl shadow-amber-100 mb-8 relative">
                             <FaCoffee size={24} />
                         </div>
                         <h4 className="text-xl font-black text-slate-800 mb-2">Breakfast</h4>
                         <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] mb-8 flex items-center gap-2"><FaRegClock /> 07:30 AM - 08:30 AM</p>
                         <p className="text-sm font-bold text-slate-600 leading-bold bg-slate-50 p-6 rounded-3xl border-l-4 border-amber-400 group-hover:bg-white transition-colors">{currentDayMenu.breakfast || 'Not set for this day'}</p>
                    </div>

                    {/* Lunch */}
                    <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 p-10 hover:shadow-xl hover:shadow-emerald-500/5 transition-all group overflow-hidden relative">
                         <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700 opacity-50"></div>
                         <div className="h-14 w-14 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-xl shadow-emerald-100 mb-8 relative">
                             <FaSun size={24} />
                         </div>
                         <h4 className="text-xl font-black text-slate-800 mb-2">Lunch</h4>
                         <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-8 flex items-center gap-2"><FaRegClock /> 12:30 PM - 02:00 PM</p>
                         <p className="text-sm font-bold text-slate-600 leading-bold bg-slate-50 p-6 rounded-3xl border-l-4 border-emerald-400 group-hover:bg-white transition-colors">{currentDayMenu.lunch || 'Not set for this day'}</p>
                    </div>

                    {/* Dinner */}
                    <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 p-10 hover:shadow-xl hover:shadow-indigo-500/5 transition-all group overflow-hidden relative">
                         <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700 opacity-50"></div>
                         <div className="h-14 w-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-100 mb-8 relative">
                             <FaMoon size={24} />
                         </div>
                         <h4 className="text-xl font-black text-slate-800 mb-2">Dinner</h4>
                         <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-8 flex items-center gap-2"><FaRegClock /> 07:30 PM - 09:00 PM</p>
                         <p className="text-sm font-bold text-slate-600 leading-bold bg-slate-50 p-6 rounded-3xl border-l-4 border-indigo-400 group-hover:bg-white transition-colors">{currentDayMenu.dinner || 'Not set for this day'}</p>
                    </div>
                </motion.div>
            </AnimatePresence>

            <div className="bg-slate-900 rounded-[40px] p-12 text-white overflow-hidden relative flex flex-col md:flex-row items-center justify-between gap-10">
                 <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.1),transparent)]"></div>
                 <div className="space-y-4 relative z-10 text-center md:text-left">
                     <h3 className="text-2xl font-black">Food Feedback Portal</h3>
                     <p className="text-slate-400 text-sm font-semibold max-w-sm">Wardens can report student feedback here for improving meal quality.</p>
                 </div>
                 <button className="bg-white text-slate-900 px-10 py-4 rounded-[28px] font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all relative z-10 flex items-center gap-4">
                     Report Issues <FaChevronRight size={10} />
                 </button>
            </div>
        </div>
    );
};

export default WardenMessView;
