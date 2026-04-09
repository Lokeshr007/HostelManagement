import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaCalendarAlt, 
  FaClipboardCheck, 
  FaUserTag, 
  FaSave, 
  FaSyncAlt,
  FaCheckCircle,
  FaTimesCircle
} from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const WardenAttendance = () => {
    const [students, setStudents] = useState([]);
    const [attendanceList, setAttendanceList] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

    const dummyChartData = [
        { day: '01 Apr', percentage: 92 },
        { day: '02 Apr', percentage: 88 },
        { day: '03 Apr', percentage: 95 },
        { day: '04 Apr', percentage: 85 },
        { day: '05 Apr', percentage: 90 },
        { day: 'Today', percentage: 94 },
    ];

    useEffect(() => {
        fetchTodayAttendance();
    }, [selectedDate]);

    const fetchTodayAttendance = async () => {
        setLoading(true);
        try {
            const res = await wardenAPI.getTodayAttendance();
            setStudents(res.data);
            
            const initialMap = {};
            res.data.forEach(s => {
                if (s.present !== null) {
                    initialMap[s.studentId] = s.present;
                }
            });
            setAttendanceList(initialMap);
        } catch (error) {
            toast.error('Failed to load attendance checklist');
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = (studentId, status) => {
        setAttendanceList(prev => ({
            ...prev,
            [studentId]: status
        }));
    };

    const handleSave = async () => {
        const payload = {
            date: selectedDate,
            attendanceList: Object.entries(attendanceList).map(([id, present]) => ({
                studentId: parseInt(id),
                present
            }))
        };

        if (payload.attendanceList.length === 0) {
            toast.error('No attendance marked to save');
            return;
        }

        setSaving(true);
        try {
            await wardenAPI.bulkMarkAttendance(payload);
            toast.success('Attendance saved successfully');
            fetchTodayAttendance();
        } catch (error) {
            toast.error('Failed to save attendance');
        } finally {
            setSaving(false);
        }
    };

    const markAll = (status) => {
        const newMap = {};
        students.forEach(s => {
            newMap[s.studentId] = status;
        });
        setAttendanceList(newMap);
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header / Controls */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
                        <FaCalendarAlt size={20} />
                    </div>
                    <div>
                        <input 
                            type="date" 
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            max={format(new Date(), 'yyyy-MM-dd')}
                            className="bg-transparent border-none text-lg font-bold text-slate-800 focus:ring-0 p-0 cursor-pointer"
                        />
                        <p className="text-xs text-slate-400 font-bold tracking-wider uppercase">Marking for {format(new Date(selectedDate), 'EEEE')}</p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button 
                        onClick={() => markAll(true)}
                        className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-bold border border-emerald-100 hover:bg-emerald-100 transition shadow-sm"
                    > Mark All Present </button>
                    <button 
                        onClick={() => markAll(false)}
                        className="px-4 py-2 bg-rose-50 text-rose-700 rounded-xl text-sm font-bold border border-rose-100 hover:bg-rose-100 transition shadow-sm"
                    > Mark All Absent </button>
                </div>
            </div>

            {/* Attendance Analytics */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-10">
                    <div>
                        <h3 className="text-xl font-black text-slate-800">Monthly Attendance Trends</h3>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Daily presence percentage analysis</p>
                    </div>
                </div>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={dummyChartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} dx={-10} domain={[0, 100]} />
                            <Tooltip 
                                cursor={{fill: '#f8fafc'}}
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontWeight: 800, fontSize: '12px' }} 
                            />
                            <Bar dataKey="percentage" radius={[8, 8, 0, 0]} barSize={40}>
                                {dummyChartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.percentage > 90 ? '#6366f1' : '#94a3b8'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Attendance List */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
                <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                    <div className="flex items-center gap-3">
                        <FaClipboardCheck className="text-indigo-600" />
                        <h3 className="font-bold text-slate-800">Student Checklist</h3>
                        <span className="bg-white text-[10px] font-black px-2 py-0.5 rounded-full border border-slate-100 uppercase tracking-tighter text-slate-500">
                            {students.length} Students Total
                        </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                        <span>Status</span>
                    </div>
                </div>

                <div className="divide-y divide-slate-50 max-h-[60vh] overflow-y-auto">
                    {students.map((student, idx) => {
                        const status = attendanceList[student.studentId];
                        return (
                            <motion.div 
                                key={student.studentId}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.03 }}
                                className="p-5 flex justify-between items-center hover:bg-slate-50/50 transition-colors group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-black text-slate-500 text-xs">
                                        {student.studentName?.[0]}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{student.studentName}</p>
                                        <div className="flex items-center gap-2 text-xs text-slate-400 font-bold mt-0.5">
                                            <FaUserTag size={10} /> {student.rollNumber || 'RO-00X'}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl border border-slate-200/50">
                                    <button 
                                        onClick={() => handleToggle(student.studentId, true)}
                                        className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 text-xs font-bold ${
                                            status === true 
                                            ? 'bg-white text-emerald-600 shadow-sm ring-1 ring-emerald-500/10' 
                                            : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                    >
                                        <FaCheckCircle size={14} className={status === true ? 'text-emerald-500' : 'text-slate-300'} /> Present
                                    </button>
                                    <button 
                                        onClick={() => handleToggle(student.studentId, false)}
                                        className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 text-xs font-bold ${
                                            status === false 
                                            ? 'bg-white text-rose-600 shadow-sm ring-1 ring-rose-500/10' 
                                            : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                    >
                                        <FaTimesCircle size={14} className={status === false ? 'text-rose-500' : 'text-slate-300'} /> Absent
                                    </button>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {students.length === 0 && (
                    <div className="p-12 text-center text-slate-400 italic font-medium">
                        No students found on your floor.
                    </div>
                )}
            </div>

            {/* Float Action Footer */}
            <div className="flex justify-end gap-4 p-4 sticky bottom-4 z-10">
                 <button 
                    onClick={fetchTodayAttendance}
                    className="p-4 bg-white text-slate-600 rounded-2xl shadow-xl shadow-slate-200 border border-slate-100 hover:bg-slate-50 transition active:scale-95"
                    title="Refresh List"
                >
                    <FaSyncAlt className={loading ? 'animate-spin' : ''} />
                </button>
                <button 
                    onClick={handleSave}
                    disabled={saving || loading}
                    className={`flex items-center gap-3 px-10 py-4 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-600/30 font-bold transition-all hover:scale-105 active:scale-95 ${
                        (saving || loading) ? 'opacity-50 grayscale cursor-not-allowed' : ''
                    }`}
                >
                    <FaSave /> {saving ? 'Saving...' : 'Submit Attendance'}
                </button>
            </div>
        </div>
    );
};

export default WardenAttendance;
