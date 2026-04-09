import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaSearch, 
  FaFilter, 
  FaGraduationCap, 
  FaPhoneAlt, 
  FaKey, 
  FaUserGraduate, 
  FaArrowRight, 
  FaRegCheckCircle 
} from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WardenStudentsList = () => {
    const [students, setStudents] = useState([]);
    const [originalStudents, setOriginalStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [yearFilter, setYearFilter] = useState('All');
    const [selectedStudent, setSelectedStudent] = useState(null);

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const res = await wardenAPI.getStudentsByFloor();
            setStudents(res.data);
            setOriginalStudents(res.data);
        } catch (error) {
            toast.error('Failed to load floor directory');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (val) => {
        setSearch(val);
        const filtered = originalStudents.filter(s => 
            s.fullName?.toLowerCase().includes(val.toLowerCase()) || 
            s.rollNumber?.toLowerCase().includes(val.toLowerCase())
        );
        setStudents(filtered);
    };

    const handleFilter = (year) => {
        setYearFilter(year);
        if (year === 'All') {
            setStudents(originalStudents);
        } else {
            const filtered = originalStudents.filter(s => s.year === year);
            setStudents(filtered);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="space-y-8">
            {/* Header Controls */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col lg:flex-row gap-6 justify-between items-center">
                <div className="flex flex-col lg:flex-row gap-4 w-full lg:w-auto">
                    <div className="relative group flex-1 lg:w-80">
                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                        <input 
                            type="text" 
                            placeholder="Find by name or roll number..." 
                            value={search}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="bg-slate-50/50 border-slate-100 rounded-2xl w-full py-3 px-11 text-sm focus:ring-2 focus:ring-indigo-600 transition-all font-semibold"
                        />
                    </div>
                    <div className="relative flex-shrink-0">
                        <FaFilter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
                        <select 
                            value={yearFilter}
                            onChange={(e) => handleFilter(e.target.value)}
                            className="bg-slate-50/50 border-slate-100 rounded-2xl py-3 pl-11 pr-8 text-sm focus:ring-2 focus:ring-indigo-600 appearance-none font-bold text-slate-700 cursor-pointer"
                        >
                            <option value="All">All Years</option>
                            <option value="1st">1st Year</option>
                            <option value="2nd">2nd Year</option>
                            <option value="3rd">3rd Year</option>
                            <option value="Final">Final Year</option>
                        </select>
                    </div>
                </div>
                
                <div className="flex items-center gap-4 text-xs font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
                    <span className="text-indigo-600">{students.length}</span> / {originalStudents.length} Students Showing
                </div>
            </div>

            {/* Students Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {students.map((student, idx) => (
                    <motion.div 
                        key={student.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="bg-white rounded-[32px] overflow-hidden shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all border border-slate-100 relative group"
                    >
                        {/* Card Top / ID Section */}
                        <div className="p-8 pb-4">
                            <div className="flex justify-between items-start mb-6">
                                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white text-xl font-black shadow-lg shadow-indigo-200">
                                    {student.fullName?.[0]}
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Status</p>
                                    <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black border border-emerald-100/50 uppercase tracking-tighter flex items-center gap-1">
                                        <FaRegCheckCircle /> Active
                                    </span>
                                </div>
                            </div>
                            
                            <h3 className="text-xl font-black text-slate-800 line-clamp-1 mb-1">{student.fullName}</h3>
                            <p className="text-xs font-bold text-indigo-600 flex items-center gap-2 mb-4">
                                <FaUserGraduate /> {student.rollNumber}
                            </p>

                            <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-50 mt-6">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Department</p>
                                    <p className="text-xs font-bold text-slate-700 truncate">{student.department || 'Computer Science'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Year</p>
                                    <p className="text-xs font-bold text-slate-700">{student.year} Year</p>
                                </div>
                            </div>
                        </div>

                        {/* Card Bottom / Contact & Room */}
                        <div className="p-8 pt-4">
                            <div className="flex items-center justify-between gap-4 mb-6">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phone</p>
                                    <a href={`tel:${student.phone}`} className="text-xs font-bold text-slate-800 flex items-center gap-2 hover:text-indigo-600 transition-colors">
                                        <FaPhoneAlt size={10} className="text-indigo-400" /> {student.phone || '987-XXX-XXXX'}
                                    </a>
                                </div>
                                
                                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center flex-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Room</p>
                                    <p className="text-sm font-black text-indigo-700 flex items-center justify-center gap-2">
                                        <FaKey size={10} /> {student.roomNumber || 'Not Set'}
                                    </p>
                                </div>
                            </div>

                            <button 
                                onClick={() => setSelectedStudent(student)}
                                className="w-full py-4 bg-slate-900 group-hover:bg-indigo-600 text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-slate-200 transition-all flex items-center justify-center gap-3 active:scale-95"
                            >
                                View Profile <FaArrowRight />
                            </button>
                        </div>
                    </motion.div>
                ))}

                <AnimatePresence>
                    {selectedStudent && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedStudent(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
                            <motion.div 
                                initial={{ scale: 0.9, opacity: 0, y: 20 }} 
                                animate={{ scale: 1, opacity: 1, y: 0 }} 
                                exit={{ scale: 0.9, opacity: 0, y: 20 }} 
                                className="bg-white rounded-[56px] w-full max-w-2xl z-10 shadow-2xl relative border border-slate-100 overflow-hidden"
                            >
                                <div className="bg-slate-900 p-12 text-white relative">
                                     <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600 rounded-full -mr-32 -mt-32 blur-[80px] opacity-20"></div>
                                     <div className="flex justify-between items-start relative z-10">
                                         <div className="flex gap-6 items-center">
                                             <div className="h-20 w-20 rounded-[32px] bg-white/10 flex items-center justify-center text-3xl font-black italic border border-white/10">
                                                 {selectedStudent.fullName?.[0]}
                                             </div>
                                             <div>
                                                 <h3 className="text-3xl font-black">{selectedStudent.fullName}</h3>
                                                 <p className="text-xs font-bold text-indigo-300 uppercase tracking-[0.2em] mt-1">{selectedStudent.rollNumber}</p>
                                             </div>
                                         </div>
                                         <button onClick={() => setSelectedStudent(null)} className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-2xl font-light hover:bg-white/10 transition-colors">&times;</button>
                                     </div>
                                </div>
                                <div className="p-12 space-y-10">
                                     <div className="grid grid-cols-2 gap-10">
                                         <div className="space-y-6">
                                             <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Academic Info</h4>
                                             <div className="space-y-4">
                                                 <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Department</p><p className="text-sm font-bold text-slate-800">{selectedStudent.department || 'Computer Science'}</p></div>
                                                 <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Year</p><p className="text-sm font-bold text-slate-800">{selectedStudent.year} Year</p></div>
                                             </div>
                                         </div>
                                         <div className="space-y-6">
                                             <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Performance</h4>
                                             <div className="space-y-4">
                                                 <div>
                                                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Attendance</p>
                                                     <div className="flex items-center gap-3">
                                                         <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-indigo-600 rounded-full" style={{width: '92%'}}></div></div>
                                                         <span className="text-xs font-black text-slate-800">92%</span>
                                                     </div>
                                                 </div>
                                                 <div>
                                                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fee Status</p>
                                                     <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black border border-emerald-100 italic">CLEARED</span>
                                                 </div>
                                             </div>
                                         </div>
                                     </div>
                                     <div className="flex gap-4">
                                         <button className="flex-1 py-4 bg-slate-50 text-slate-800 rounded-2xl font-black text-xs uppercase tracking-widest border border-slate-100 hover:bg-slate-100 transition shadow-sm">View Full History</button>
                                         <button className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:scale-[1.02] active:scale-95 transition-all">Update Details</button>
                                     </div>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {students.length === 0 && !loading && (
                    <div className="col-span-full py-24 text-center">
                        <div className="bg-slate-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                             <FaSearch size={32} />
                        </div>
                        <h4 className="text-xl font-bold text-slate-800 mb-2">No Students Found</h4>
                        <p className="text-slate-500 font-medium">Try adjusting your search or filters.</p>
                        <button onClick={() => { setSearch(''); handleFilter('All'); }} className="mt-6 text-indigo-600 font-black text-xs uppercase tracking-widest border-b-2 border-indigo-200 pb-1 hover:border-indigo-600 transition-colors">
                            Reset Search
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default WardenStudentsList;
