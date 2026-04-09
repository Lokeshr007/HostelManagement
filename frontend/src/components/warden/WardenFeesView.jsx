import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaMoneyCheckAlt, 
  FaExclamationTriangle, 
  FaCheckCircle, 
  FaSearch, 
  FaCaretDown, 
  FaHistory, 
  FaWallet 
} from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WardenFeesView = () => {
    const [fees, setFees] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [feesRes, summaryRes] = await Promise.all([
                wardenAPI.getFeesForStudents(),
                wardenAPI.getFeeSummary()
            ]);
            setFees(feesRes.data);
            setSummary(summaryRes.data);
        } catch (error) {
            toast.error('Failed to load fee information');
        } finally {
            setLoading(false);
        }
    };

    const filteredFees = fees.filter(f => 
        f.studentName?.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return (
        <div className="flex justify-center items-center h-64 text-indigo-600">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-current"></div>
        </div>
    );

    return (
        <div className="space-y-12 max-w-7xl mx-auto">
            {/* Quick Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white p-10 rounded-[48px] shadow-sm border border-slate-100 flex flex-col justify-between group overflow-hidden relative active:scale-[0.98] transition-all">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-700 opacity-50"></div>
                    <div>
                        <div className="h-14 w-14 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-xl shadow-emerald-100 mb-6 relative">
                            <FaWallet size={24} />
                        </div>
                        <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1.5 leading-none">Total Collected</h4>
                        <h3 className="text-4xl font-black text-slate-800 tracking-tight leading-none">₹{summary?.totalCollected?.toLocaleString() || '0'}</h3>
                    </div>
                </div>
                
                <div className="bg-white p-10 rounded-[48px] shadow-sm border border-slate-100 flex flex-col justify-between group overflow-hidden relative active:scale-[0.98] transition-all">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-700 opacity-50"></div>
                     <div>
                        <div className="h-14 w-14 rounded-2xl bg-rose-500 flex items-center justify-center text-white shadow-xl shadow-rose-100 mb-6 relative">
                            <FaExclamationTriangle size={24} />
                        </div>
                        <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1.5 leading-none">Pending Dues</h4>
                        <h3 className="text-4xl font-black text-slate-800 tracking-tight leading-none">₹{summary?.totalPending?.toLocaleString() || '0'}</h3>
                    </div>
                </div>

                <div className="bg-slate-900 p-10 rounded-[48px] shadow-xl text-white flex flex-col justify-center relative overflow-hidden group">
                     <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-600 rounded-full -mr-24 -mt-24 blur-[60px] opacity-20 transition-transform duration-1000 group-hover:scale-150"></div>
                     <div className="relative z-10 text-center">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Collection Accuracy</p>
                        <h3 className="text-6xl font-black mb-2 leading-none">{summary?.collectionPercentage?.toFixed(0) || 0}%</h3>
                    </div>
                </div>
            </div>

            {/* Fees Table */}
            <div className="bg-white rounded-[48px] shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-10 border-b border-slate-50 flex flex-col lg:flex-row justify-between items-center gap-8 bg-slate-50/20">
                     <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                            <FaMoneyCheckAlt size={20} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-slate-800 tracking-tight">Fee Directory</h3>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Floor-level Payment Monitoring</p>
                        </div>
                     </div>
                     <div className="relative w-full lg:w-96 group">
                        <FaSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                        <input 
                            type="text" 
                            placeholder="Find student by name..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-[24px] py-4 pl-14 pr-8 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all font-semibold"
                        />
                     </div>
                </div>

                <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="p-8 text-[12px] font-black text-slate-400 uppercase tracking-widest pl-12">Student Profile</th>
                                <th className="p-8 text-[12px] font-black text-slate-400 uppercase tracking-widest">Fee Type</th>
                                <th className="p-8 text-[12px] font-black text-slate-400 uppercase tracking-widest text-center">Period</th>
                                <th className="p-8 text-[12px] font-black text-slate-400 uppercase tracking-widest text-right pr-12">Amount</th>
                                <th className="p-8 text-[12px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredFees.map((fee, idx) => (
                                <motion.tr 
                                    key={fee.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.02 }}
                                    className="group hover:bg-slate-50/50 transition-colors cursor-pointer"
                                    onClick={() => toast.info('Detailed breakdown coming soon!')}
                                >
                                    <td className="p-8 pl-12">
                                        <div className="flex items-center gap-5">
                                            <div className="h-12 w-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 font-black text-xs">
                                                {fee.studentName?.[0]}
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-800 text-sm group-hover:text-indigo-600 transition-colors leading-none mb-1">{fee.studentName}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">View Transaction History</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-8">
                                        <span className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black border border-slate-200/50 uppercase tracking-widest italic group-hover:bg-white group-hover:border-slate-300 transition-colors">
                                            {fee.feeType?.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="p-8 text-center text-xs font-black text-slate-500 uppercase tracking-widest italic leading-none">
                                        {fee.month && fee.year ? `${format(new Date(fee.year, fee.month - 1), 'MMMM')} ${fee.year}` : `Year ${fee.year}`}
                                    </td>
                                    <td className="p-8 text-right pr-12 text-sm font-black text-slate-800 tabular-nums">
                                        ₹{fee.amount?.toLocaleString()}
                                    </td>
                                    <td className="p-8 text-center pr-12">
                                        <div className="flex justify-center">
                                            <span className={`px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border italic tabular-nums leading-none ${
                                                fee.paid 
                                                ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                                                : 'bg-rose-50 text-rose-600 border-rose-100'
                                            }`}>
                                                {fee.paid ? <FaCheckCircle /> : <FaHistory />} {fee.paid ? 'Cleared' : 'Due'}
                                            </span>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredFees.length === 0 && (
                    <div className="p-24 text-center">
                        <div className="bg-slate-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                             <FaSearch size={32} />
                        </div>
                        <h4 className="text-xl font-bold text-slate-800 mb-2">No Fee Records Found</h4>
                        <p className="text-slate-500 font-medium">No results matching your current student search.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default WardenFeesView;
