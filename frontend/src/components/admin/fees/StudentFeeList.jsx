import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaFilter, FaIdCard, FaReceipt, FaMoneyCheckAlt, FaArrowLeft, FaEye, FaCheckCircle, FaClock } from 'react-icons/fa';
import { adminAPI } from '../../../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const StudentFeeList = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentFees, setStudentFees] = useState([]);

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getAllStudents();
            setStudents(res.data);
        } catch (error) {
            toast.error('Failed to load students');
        } finally {
            setLoading(false);
        }
    };

    const fetchStudentFeeDetails = async (student) => {
        try {
            const res = await adminAPI.getStudentFees(student.id);
            setStudentFees(res.data);
            setSelectedStudent(student);
        } catch (error) {
            toast.error('Failed to load fee details');
        }
    };

    const markPaid = async (feeId) => {
        try {
            const txId = prompt("Enter transaction ID (Optional):");
            await adminAPI.markFeeAsPaid(feeId, txId, new Date().toISOString().split('T')[0]);
            toast.success('Fee marked as paid');
            fetchStudentFeeDetails(selectedStudent);
        } catch (error) {
            toast.error('Failed to update fee');
        }
    };

    const calculateFee = async (studentId) => {
        try {
            const month = prompt("Enter month (1-12):", new Date().getMonth() + 1);
            const year = prompt("Enter year:", new Date().getFullYear());
            if (!month || !year) return;
            await adminAPI.calculateStudentFees(studentId, parseInt(month), parseInt(year));
            toast.success('Fee calculated successfully');
            if (selectedStudent) fetchStudentFeeDetails(selectedStudent);
        } catch (error) {
            toast.error('Failed to calculate fee');
        }
    };

    const filteredStudents = students.filter(s =>
        (s.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.rollNumber?.toLowerCase().includes(searchTerm.toLowerCase()))
        && (filterStatus === 'ALL' || s.department === filterStatus)
    );

    if (selectedStudent) {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <button onClick={() => setSelectedStudent(null)} className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors font-medium">
                    <FaArrowLeft /> Back to List
                </button>

                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-8">
                    <div className="w-24 h-24 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
                        <FaIdCard size={48} />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900">{selectedStudent.fullName}</h2>
                        <div className="flex gap-4 mt-2 text-gray-500">
                            <span>{selectedStudent.rollNumber}</span>
                            <span>•</span>
                            <span>{selectedStudent.department}</span>
                            <span>•</span>
                            <span>{selectedStudent.year} Year</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl overflow-hidden border border-gray-100">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <h3 className="font-semibold text-gray-800">Fee History</h3>
                        <button 
                            onClick={() => calculateFee(selectedStudent.id)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                        >
                            Calculate New Fee
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-[#f8fafc] text-[#64748b] text-[0.8rem] border-b border-[#e2e8f0]">
                                <tr>
                                    <th className="px-6 py-4 text-left font-semibold uppercase tracking-wider">Month/Year</th>
                                    <th className="px-6 py-4 text-left font-semibold uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-4 text-left font-semibold uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-4 text-left font-semibold uppercase tracking-wider">Due Date</th>
                                    <th className="px-6 py-4 text-left font-semibold uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-center font-semibold uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#e2e8f0]">
                                {studentFees.map((fee) => (
                                    <tr key={fee.id} className="hover:bg-[#f1f5f9] transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#1e293b]">
                                            {fee.month ? `${format(new Date(2000, fee.month - 1), 'MMMM')} ${fee.year}` : 'Annual ' + fee.year}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 rounded-full text-[0.75rem] font-bold ${
                                                fee.feeType === 'MESS_FEE' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                                            }`}>
                                                {fee.feeType?.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-[#0f172a] font-semibold">₹{fee.amount.toLocaleString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-[#64748b]">
                                            {format(new Date(fee.dueDate), 'dd MMM yyyy')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {fee.paid ? (
                                                <span className="flex items-center gap-1.5 text-emerald-600 font-semibold bg-emerald-50 px-3 py-1 rounded-full w-fit">
                                                    <FaCheckCircle className="text-[0.85rem]" /> Paid
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1.5 text-rose-600 font-semibold bg-rose-50 px-3 py-1 rounded-full w-fit">
                                                    <FaClock className="text-[0.85rem]" /> Pending
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center space-x-3">
                                            {!fee.paid && (
                                                <button onClick={() => markPaid(fee.id)} className="text-blue-600 hover:text-blue-800 font-medium text-sm">
                                                    Mark Paid
                                                </button>
                                            )}
                                            {fee.paid && (
                                                <button className="text-gray-600 hover:text-gray-800 flex items-center gap-1 mx-auto text-sm">
                                                    <FaReceipt /> Receipt
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-grow">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Search student by name, roll no..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                </div>
                <div className="flex gap-2">
                    <select 
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none min-w-[150px]"
                    >
                        <option value="ALL">All Departments</option>
                        <option value="CSE">CSE</option>
                        <option value="ECE">ECE</option>
                        <option value="EEE">EEE</option>
                        <option value="ME">ME</option>
                        <option value="CE">CE</option>
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-[#f8fafc] text-[#64748b] text-[0.8rem] border-b border-[#e2e8f0]">
                            <tr>
                                <th className="px-6 py-4 text-left font-semibold uppercase tracking-wider">Student Details</th>
                                <th className="px-6 py-4 text-left font-semibold uppercase tracking-wider">Department/Year</th>
                                <th className="px-6 py-4 text-left font-semibold uppercase tracking-wider">Roll Number</th>
                                <th className="px-6 py-4 text-center font-semibold uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e2e8f0]">
                            {filteredStudents.map((s) => (
                                <tr key={s.id} className="hover:bg-[#f1f5f9] transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                                                {s.fullName?.charAt(0)}
                                            </div>
                                            <span className="font-semibold text-[#1e293b]">{s.fullName}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-[#334155]">{s.department}</span>
                                            <span className="text-[0.7rem] text-[#64748b] uppercase">{s.year} Year</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600">{s.rollNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <div className="flex items-center justify-center gap-4">
                                            <button onClick={() => fetchStudentFeeDetails(s)} className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm flex items-center gap-1">
                                                <FaEye /> View Fees
                                            </button>
                                            <button onClick={() => calculateFee(s.id)} className="text-emerald-600 hover:text-emerald-800 font-semibold text-sm flex items-center gap-1">
                                                <FaMoneyCheckAlt /> Calculate
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default StudentFeeList;
