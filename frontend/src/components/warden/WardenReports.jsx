import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaFilePdf, 
  FaFileExcel, 
  FaCalendarAlt, 
  FaDownload, 
  FaClipboardList, 
  FaUserGraduate, 
  FaEnvelopeOpen 
} from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const WardenReports = () => {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [loading, setLoading] = useState(false);

    const handleDownload = async (type) => {
        setLoading(true);
        try {
            const res = await adminAPI.downloadAttendanceReport({ month, year, format: type });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `AttendanceReport_${month}_${year}.${type === 'excel' ? 'xlsx' : 'pdf'}`);
            document.body.appendChild(link);
            link.click();
            toast.success('Report downloaded successfully');
        } catch (error) {
            toast.error('Failed to generate report');
        } finally {
            setLoading(false);
        }
    };

    const reportTypes = [
        { id: 'attendance', label: 'Attendance Report', icon: <FaClipboardList />, color: 'bg-indigo-600', description: 'Monthly student presence/absence record' },
        { id: 'students', label: 'Students List', icon: <FaUserGraduate />, color: 'bg-emerald-600', description: 'Complete floor-wise student directory' },
        { id: 'leaves', label: 'Leave Summary', icon: <FaEnvelopeOpen />, color: 'bg-amber-600', description: 'Overview of all approved leave applications' },
    ];

    return (
        <div className="max-w-5xl mx-auto space-y-12">
            <header className="space-y-4 bg-white p-10 rounded-[48px] shadow-sm border border-slate-100 overflow-hidden relative group">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 group-hover:scale-150 transition-transform duration-1000 opacity-50"></div>
                 <h3 className="text-3xl font-black text-slate-800 tracking-tight leading-tight relative">Resource Downloads</h3>
                 <p className="text-slate-500 font-bold text-sm tracking-wide relative">Generate and export floor reports for administrative use.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {reportTypes.map(report => (
                    <motion.div 
                        key={report.id}
                        whileHover={{ y: -5 }}
                        className="bg-white rounded-[40px] shadow-sm border border-slate-100 p-10 overflow-hidden relative group"
                    >
                        <div className={`h-16 w-16 ${report.color} rounded-2xl flex items-center justify-center text-white mb-8 shadow-xl shadow-slate-100`}>
                            {report.icon}
                        </div>
                        <h4 className="text-xl font-black text-slate-800 mb-2">{report.label}</h4>
                        <p className="text-xs font-bold text-slate-400 mb-10 leading-relaxed uppercase tracking-widest">{report.description}</p>
                        
                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <select 
                                    value={month} onChange={(e) => setMonth(e.target.value)}
                                    className="flex-1 bg-slate-50 border-slate-100 rounded-2xl py-3 px-4 text-xs font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-indigo-600 transition-all appearance-none cursor-pointer"
                                >
                                    {Array.from({length: 12}, (_, i) => (
                                        <option key={i+1} value={i+1}>{format(new Date(2026, i, 1), 'MMMM')}</option>
                                    ))}
                                </select>
                                <select 
                                    value={year} onChange={(e) => setYear(e.target.value)}
                                    className="flex-1 bg-slate-50 border-slate-100 rounded-2xl py-3 px-4 text-xs font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-indigo-600 transition-all appearance-none cursor-pointer"
                                >
                                    <option value="2026">2026</option>
                                    <option value="2025">2025</option>
                                </select>
                            </div>

                            <div className="flex gap-2">
                                <button 
                                    onClick={() => handleDownload('excel')}
                                    disabled={loading}
                                    className="flex-1 py-4 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-[10px] uppercase tracking-widest border border-emerald-100/50 hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                                >
                                    <FaFileExcel /> EXCEL
                                </button>
                                <button 
                                    onClick={() => handleDownload('pdf')}
                                    disabled={loading}
                                    className="flex-1 py-4 bg-rose-50 text-rose-700 rounded-2xl font-black text-[10px] uppercase tracking-widest border border-rose-100/50 hover:bg-rose-600 hover:text-white transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                                >
                                    <FaFilePdf /> PDF
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="bg-slate-900 rounded-[48px] p-12 text-white flex flex-col md:flex-row items-center justify-between gap-10 overflow-hidden relative">
                 <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.1),transparent)] pointer-events-none"></div>
                 <div className="space-y-4 relative text-center md:text-left">
                     <h4 className="text-2xl font-black">Archive Access</h4>
                     <p className="text-slate-400 text-sm font-semibold max-w-sm">Access historical data and compliance certificates for your floor students.</p>
                 </div>
                 <button className="px-10 py-5 bg-indigo-600 rounded-[28px] font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-600/30 hover:scale-105 active:scale-95 transition-all relative flex items-center gap-4">
                     Open Archives <FaDownload size={10} />
                 </button>
            </div>
        </div>
    );
};

export default WardenReports;
