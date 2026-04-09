import React from 'react';
import { motion } from 'framer-motion';
import { 
  FaUserGraduate, 
  FaUserCheck, 
  FaUserTimes, 
  FaCalendarCheck, 
  FaBed, 
  FaFileAlt,
  FaPhoneAlt
} from 'react-icons/fa';

const WardenStats = ({ stats, profile }) => {
    if (!stats || !profile) return null;

    const cards = [
        { title: 'Total Students', value: stats.totalStudents, icon: <FaUserGraduate />, color: 'bg-indigo-500', trend: 'Assigned to your floor' },
        { title: 'Present Today', value: stats.presentToday, icon: <FaUserCheck />, color: 'bg-emerald-500', trend: `${((stats.presentToday/stats.totalStudents)*100).toFixed(1)}% attendance` },
        { title: 'Absent Today', value: stats.absentToday, icon: <FaUserTimes />, color: 'bg-rose-500', trend: 'Requires attention' },
        { title: 'Pending Leaves', value: stats.pendingLeaves, icon: <FaFileAlt />, color: 'bg-amber-500', trend: 'Awaiting approval' },
    ];

    return (
        <div className="space-y-8">
            {/* Quick Profile Overview */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-3xl p-8 text-white shadow-xl shadow-slate-200"
            >
                <div className="flex flex-col md:flex-row justify-between gap-8">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            On Duty • {profile.assignedHostel || 'No Hostel'}
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight">
                            Good Day, Warden {profile.fullName}!
                        </h2>
                        <p className="text-slate-400 max-w-lg leading-relaxed">
                            You are managing <span className="text-white font-semibold">Floor {profile.assignedFloor}</span> for the 
                            <span className="text-white font-semibold"> {profile.studentYear} Year</span> students.
                        </p>
                    </div>
                    
                    <div className="flex gap-4">
                        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-5 border border-white/10 flex flex-col justify-center items-center text-center">
                            <FaBed className="text-2xl text-indigo-400 mb-2" />
                            <p className="text-2xl font-bold">{stats.availableRooms}</p>
                            <p className="text-xs text-slate-400 uppercase tracking-tighter">Rooms Free</p>
                        </div>
                        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-5 border border-white/10 flex flex-col justify-center items-center text-center">
                            <FaCalendarCheck className="text-2xl text-emerald-400 mb-2" />
                            <p className="text-2xl font-bold">{stats.monthlyAttendancePercentage}%</p>
                            <p className="text-xs text-slate-400 uppercase tracking-tighter">Month Avg</p>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {cards.map((card, idx) => (
                    <motion.div 
                        key={idx}
                        whileHover={{ y: -5 }}
                        className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col gap-4"
                    >
                        <div className="flex justify-between items-start">
                            <div className={`${card.color} p-3.5 rounded-2xl text-white shadow-lg`}>
                                {card.icon}
                            </div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Dynamic</span>
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm font-semibold">{card.title}</p>
                            <h3 className="text-3xl font-black text-slate-800 mt-1">{card.value}</h3>
                            <p className="text-xs text-slate-400 mt-2 font-medium">{card.trend}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Middle Section: Schedule & Activities */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Today's Schedule */}
                <div className="lg:col-span-1 bg-white rounded-[40px] shadow-sm border border-slate-100 p-8">
                    <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
                        <FaCalendarCheck className="text-indigo-600" /> Today's Schedule
                    </h3>
                    <div className="space-y-4">
                        <div className="p-4 bg-emerald-50 rounded-3xl border border-emerald-100/50">
                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Morning Session</p>
                            <p className="text-sm font-bold text-slate-800">Attendance Marking</p>
                            <p className="text-xs text-emerald-700/60 font-bold mt-0.5">07:00 AM - 08:30 AM</p>
                        </div>
                        <div className="p-4 bg-amber-50 rounded-3xl border border-amber-100/50">
                            <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Mess Timing</p>
                            <p className="text-sm font-bold text-slate-800">Breakfast Served</p>
                            <p className="text-xs text-amber-700/60 font-bold mt-0.5">07:30 AM - 09:00 AM</p>
                        </div>
                        <div className="p-4 bg-indigo-50 rounded-3xl border border-indigo-100/50">
                            <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Office Hours</p>
                            <p className="text-sm font-bold text-slate-800">Leave Approvals</p>
                            <p className="text-xs text-indigo-700/60 font-bold mt-0.5">10:00 AM - 12:00 PM</p>
                        </div>
                    </div>
                </div>

                {/* Recent Activities */}
                <div className="lg:col-span-2 bg-white rounded-[40px] shadow-sm border border-slate-100 p-8">
                    <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
                        <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                        Recent Floor Activity
                    </h3>
                    <div className="space-y-6">
                        {[
                            { title: 'Leave Application', desc: 'Ravi Kumar (CS-102) applied for 2 days leave.', time: '10 mins ago', color: 'bg-amber-500' },
                            { title: 'Attendance Marked', desc: 'Morning session attendance for Floor 3 completed.', time: '2 hours ago', color: 'bg-emerald-500' },
                            { title: 'Room Allocation', desc: 'Suresh Raina moved to D-104.', time: 'Yesterday', color: 'bg-indigo-500' },
                        ].map((activity, i) => (
                            <div key={i} className="flex gap-4 relative">
                                <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-1.5 ${activity.color} shadow-lg shadow-${activity.color}/20`}></div>
                                <div className="pb-4">
                                    <div className="flex items-center gap-3">
                                        <p className="text-sm font-black text-slate-800">{activity.title}</p>
                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{activity.time}</span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed">{activity.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="mt-4 text-xs font-black text-indigo-600 uppercase tracking-widest border-b-2 border-indigo-50 pb-1 hover:border-indigo-600 transition-all">
                        View All Activities
                    </button>
                </div>
            </div>

            {/* Quick Actions & Helpdesk */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Mark Attendance', icon: <FaCalendarCheck />, color: 'bg-slate-900', hover: 'hover:bg-indigo-600' },
                    { label: 'View Pending Leaves', icon: <FaFileAlt />, color: 'bg-slate-900', hover: 'hover:bg-amber-600' },
                    { label: 'Allocate Room', icon: <FaBed />, color: 'bg-slate-900', hover: 'hover:bg-emerald-600' },
                    { label: 'Contact Support', icon: <FaPhoneAlt />, color: 'bg-slate-900', hover: 'hover:bg-rose-600' },
                ].map((action, i) => (
                    <button 
                        key={i}
                        className={`w-full py-6 ${action.color} ${action.hover} text-white rounded-[32px] font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-slate-200 transition-all flex flex-col items-center justify-center gap-3 active:scale-95`}
                    >
                        <div className="text-xl">{action.icon}</div>
                        {action.label}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default WardenStats;
