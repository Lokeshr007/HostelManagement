import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaCalendarAlt, 
  FaCheckCircle, 
  FaTimesCircle, 
  FaHistory, 
  FaPlus,
  FaSearch,
  FaFileInvoiceDollar
} from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { format, differenceInDays } from 'date-fns';

const WardenODRequests = () => {
    const [ods, setOds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('pending');
    const [showMarkOD, setShowMarkOD] = useState(false);
    const [students, setStudents] = useState([]);
    const [newOD, setNewOD] = useState({ studentId: '', fromDate: '', toDate: '', reason: '' });

    useEffect(() => {
        fetchOds();
        fetchStudents();
    }, []);

    const fetchOds = async () => {
        setLoading(true);
        try {
            const res = await wardenAPI.getPendingODs();
            setOds(res.data);
        } catch (error) {
            toast.error('Failed to load OD requests');
        } finally {
            setLoading(false);
        }
    };

    const fetchStudents = async () => {
        try {
            const res = await wardenAPI.getStudentsByFloor();
            setStudents(res.data);
        } catch (error) {}
    };

    const handleApprove = async (id) => {
        try {
            await wardenAPI.approveOD(id);
            toast.success('OD Approved. Mess fee will be adjusted.');
            setOds(prev => prev.filter(o => o.id !== id));
        } catch (error) {
            toast.error('Approval failed');
        }
    };

    const handleMarkOD = async (e) => {
        e.preventDefault();
        try {
            await wardenAPI.markOD(newOD);
            toast.success('OD Marked successfully');
            setShowMarkOD(false);
            fetchOds();
        } catch (error) {
            toast.error('Action failed');
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64 text-indigo-600">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-current"></div>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <header className="flex justify-between items-center">
                <div>
                    <h3 className="text-3xl font-black text-slate-800">On-Duty Management</h3>
                    <p className="text-slate-500 font-bold text-sm mt-1">Manage student official leave and mess fee deductions.</p>
                </div>
                <button 
                    onClick={() => setShowMarkOD(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 transition-all hover:scale-105 active:scale-95"
                >
                    <FaPlus /> Mark New OD
                </button>
            </header>

            <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex gap-6">
                    {['pending', 'approved', 'history'].map(tab => (
                        <button 
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`text-xs font-black uppercase tracking-widest pb-2 border-b-2 transition-all ${
                                activeTab === tab ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="p-8">
                    {ods.length === 0 ? (
                        <div className="text-center py-20 text-slate-400 font-bold italic">
                            No OD requests found in this category.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {ods.map(od => (
                                <motion.div 
                                    key={od.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-slate-50 rounded-3xl p-6 border border-slate-100 flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h4 className="font-black text-slate-800">{od.studentName}</h4>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{od.studentRoll}</p>
                                            </div>
                                            <div className="bg-white px-3 py-1 rounded-full border border-indigo-100 text-indigo-600 text-[10px] font-black uppercase italic">
                                                {od.status}
                                            </div>
                                        </div>
                                        <div className="space-y-3 mb-6">
                                            <div className="flex items-center gap-3 text-xs font-bold text-slate-600">
                                                <FaCalendarAlt className="text-indigo-400" />
                                                {format(new Date(od.fromDate), 'dd MMM')} - {format(new Date(od.toDate), 'dd MMM yyyy')}
                                            </div>
                                            <div className="flex items-center gap-3 text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                                                <FaFileInvoiceDollar /> Deduction: ₹{od.totalDays * 150} ({od.totalDays} Days)
                                            </div>
                                            <p className="text-xs text-slate-500 italic bg-white p-3 rounded-xl border border-slate-100">
                                                "{od.reason}"
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => handleApprove(od.id)}
                                            className="flex-1 py-3 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
                                        >
                                            <FaCheckCircle /> Approve
                                        </button>
                                        <button className="flex-1 py-3 bg-white text-rose-500 border border-rose-100 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2">
                                            <FaTimesCircle /> Reject
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Mark OD Modal */}
            <AnimatePresence>
                {showMarkOD && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setShowMarkOD(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-[40px] p-10 w-full max-w-lg z-10 shadow-2xl relative border border-slate-100">
                            <h3 className="text-2xl font-black text-slate-800 mb-6">Mark New OD Record</h3>
                            <form onSubmit={handleMarkOD} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Student</label>
                                    <select 
                                        value={newOD.studentId}
                                        onChange={(e) => setNewOD({...newOD, studentId: e.target.value})}
                                        className="w-full bg-slate-50 border-slate-100 rounded-2xl py-4 px-6 text-sm outline-none focus:ring-2 focus:ring-indigo-600 font-bold"
                                        required
                                    >
                                        <option value="">Choose student...</option>
                                        {students.map(s => <option key={s.id} value={s.id}>{s.fullName} ({s.rollNumber})</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">From</label>
                                        <input type="date" value={newOD.fromDate} onChange={(e) => setNewOD({...newOD, fromDate: e.target.value})} required className="w-full bg-slate-50 border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">To</label>
                                        <input type="date" value={newOD.toDate} onChange={(e) => setNewOD({...newOD, toDate: e.target.value})} required className="w-full bg-slate-50 border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reason</label>
                                    <textarea value={newOD.reason} onChange={(e) => setNewOD({...newOD, reason: e.target.value})} placeholder="Official reason for OD..." className="w-full bg-slate-50 border-slate-100 rounded-2xl py-4 px-6 text-sm font-semibold h-32" required />
                                </div>
                                <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:scale-[1.02] active:scale-95 transition-all">
                                    Confirm OD Record
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default WardenODRequests;
