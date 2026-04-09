import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaCalendarTimes, 
  FaExclamationCircle, 
  FaCheck, 
  FaTimes, 
  FaMapMarkerAlt, 
  FaClock, 
  FaCalendarCheck 
} from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const WardenLeavesList = () => {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    useEffect(() => {
        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        setLoading(true);
        try {
            const res = await wardenAPI.getPendingLeaves();
            setLeaves(res.data);
        } catch (error) {
            toast.error('Failed to load leave requests');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, action) => {
        setProcessingId(id);
        try {
            if (action === 'approve') {
                await wardenAPI.approveLeave(id);
                toast.success('Leave approved successfully');
            } else {
                await wardenAPI.rejectLeave(id);
                toast.error('Leave rejected');
            }
            // Update local state smoothly
            setLeaves(prev => prev.filter(l => l.id !== id));
        } catch (error) {
            toast.error('Action failed. Try again.');
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h3 className="text-3xl font-black text-slate-800 leading-tight">Leave Verification</h3>
                    <p className="text-slate-500 font-semibold text-sm mt-1 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        {leaves.length} Pending requests require your attention
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <AnimatePresence>
                    {leaves.map((leave, idx) => (
                        <motion.div 
                            key={leave.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, x: 20 }}
                            layout
                            className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden flex flex-col group relative hover:shadow-xl hover:shadow-slate-200/50 transition-all"
                        >
                            <div className="p-10 flex-1">
                                {/* Student Profile Header */}
                                <div className="flex justify-between items-start mb-8">
                                    <div className="flex items-center gap-5">
                                        <div className="h-16 w-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 group-hover:bg-indigo-50 group-hover:text-indigo-600 group-hover:border-indigo-100 transition-colors">
                                            <FaCalendarTimes size={28} />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-black text-slate-800">{leave.studentName}</h4>
                                            <p className="text-xs font-bold text-slate-400 group-hover:text-slate-600 transition-colors uppercase tracking-widest">{leave.studentRoll}</p>
                                        </div>
                                    </div>
                                    <div className="bg-amber-50 text-amber-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-100 italic">
                                        Pending
                                    </div>
                                </div>

                                {/* Request Details */}
                                <div className="grid grid-cols-2 gap-6 p-6 rounded-3xl bg-slate-50/50 border border-slate-100 group-hover:bg-indigo-50/20 group-hover:border-indigo-100/50 transition-colors">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5"><FaCalendarCheck className="text-indigo-400" /> Start Date</p>
                                        <p className="text-sm font-black text-slate-700">{format(new Date(leave.fromDate), 'dd MMMM yyyy')}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5"><FaClock className="text-rose-400" /> End Date</p>
                                        <p className="text-sm font-black text-slate-700">{format(new Date(leave.toDate), 'dd MMMM yyyy')}</p>
                                    </div>
                                </div>

                                <div className="mt-8 space-y-2">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><FaMapMarkerAlt className="text-indigo-600" /> Stated Reason</p>
                                    <p className="text-sm font-semibold text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl italic border-l-4 border-indigo-200">
                                        "{leave.reason}"
                                    </p>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="p-8 border-t border-slate-50 flex gap-4 bg-slate-50/20">
                                <button 
                                    onClick={() => handleAction(leave.id, 'reject')}
                                    disabled={processingId === leave.id}
                                    className="flex-1 py-4 bg-white text-rose-600 border border-rose-100 rounded-3xl font-black text-xs uppercase tracking-widest shadow-sm hover:bg-rose-50 hover:text-rose-700 transition active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    <FaTimes /> Reject
                                </button>
                                <button 
                                    onClick={() => handleAction(leave.id, 'approve')}
                                    disabled={processingId === leave.id}
                                    className="flex-2 flex-[2] py-4 bg-slate-900 group-hover:bg-indigo-600 text-white rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-200 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                                >
                                    <FaCheck /> {processingId === leave.id ? 'Processing...' : 'Approve Leave'}
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {leaves.length === 0 && (
                <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 p-24 text-center">
                    <div className="bg-emerald-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 text-emerald-500 shadow-xl shadow-emerald-50 border border-emerald-100">
                         <FaCheck size={32} />
                    </div>
                    <h4 className="text-2xl font-black text-slate-800 mb-2">Zero Pending Requests</h4>
                    <p className="text-slate-500 font-bold max-w-sm mx-auto">Great work! You've cleared all the leave applications for your floor students.</p>
                </div>
            )}
        </div>
    );
};

export default WardenLeavesList;
