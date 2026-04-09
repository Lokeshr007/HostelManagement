import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaMoneyBillWave, FaCheckCircle, FaTimesCircle, FaDownload, FaSearch, FaSyncAlt } from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WardenFeeStatus = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchFeeData();
  }, []);

  useEffect(() => {
    filterData();
  }, [searchTerm, filterStatus, students]);

  const fetchFeeData = async () => {
    setLoading(true);
    try {
      // Fetch real fee data from backend
      const response = await wardenAPI.getFeesByWarden();
      const feeData = response.data || [];
      
      // Transform data for display
      const studentsWithFees = feeData.map(item => ({
        id: item.studentId,
        rollNumber: item.rollNumber,
        fullName: item.studentName,
        department: item.department,
        year: item.year,
        roomNumber: item.roomNumber,
        messFee: {
          month: item.month ? new Date(item.year, item.month - 1).toLocaleString('default', { month: 'long' }) : 'Current',
          amount: item.messFeeAmount || 4500,
          paid: item.messFeePaid || false,
          paidDate: item.messFeePaidDate,
          dueDate: item.messFeeDueDate,
          odDeduction: item.odDeduction || 0
        },
        hostelFee: {
          year: item.year,
          amount: item.hostelFeeAmount || 30000,
          paid: item.hostelFeePaid || false,
          paidDate: item.hostelFeePaidDate,
          dueDate: item.hostelFeeDueDate
        }
      }));
      
      setStudents(studentsWithFees);
      setFilteredStudents(studentsWithFees);
    } catch (error) {
      console.error('Failed to fetch fee data:', error);
      toast.error('Failed to fetch fee data');
      setStudents([]);
      setFilteredStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const filterData = () => {
    let filtered = [...students];
    if (searchTerm) {
      filtered = filtered.filter(s => 
        s.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.rollNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filterStatus === 'paid') {
      filtered = filtered.filter(s => s.messFee.paid);
    } else if (filterStatus === 'pending') {
      filtered = filtered.filter(s => !s.messFee.paid);
    }
    setFilteredStudents(filtered);
  };

  const downloadReceipt = async (student) => {
    try {
      const response = await wardenAPI.downloadFeeReceipt(student.id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `fee_receipt_${student.rollNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`Receipt downloaded for ${student.fullName}`);
    } catch (error) {
      console.error('Failed to download receipt:', error);
      toast.error('Failed to download receipt');
    }
  };

  const downloadFeeReport = async () => {
    try {
      const response = await wardenAPI.getFeeReport();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `fee_report_${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Fee report downloaded successfully');
    } catch (error) {
      console.error('Failed to download report:', error);
      toast.error('Failed to download report');
    }
  };

  const refreshData = () => {
    fetchFeeData();
    toast.success('Data refreshed');
  };

  const getTotalStudents = () => students.length;
  const getTotalPaid = () => students.filter(s => s.messFee.paid).length;
  const getTotalPending = () => students.filter(s => !s.messFee.paid).length;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Fee Status</h1>
          <p className="text-gray-500 mt-1">View fee payment status of students (Read Only)</p>
        </motion.div>
        <div className="flex gap-3">
          <button
            onClick={downloadFeeReport}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition shadow-md"
          >
            <FaDownload /> Download Report
          </button>
          <button
            onClick={refreshData}
            className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
          >
            <FaSyncAlt /> Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
          <div className="flex items-center gap-3">
            <FaMoneyBillWave className="text-blue-600 text-2xl" />
            <div>
              <p className="text-sm text-blue-600">Total Students</p>
              <p className="text-2xl font-bold text-blue-700">{getTotalStudents()}</p>
            </div>
          </div>
        </div>
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <div className="flex items-center gap-3">
            <FaCheckCircle className="text-green-600 text-2xl" />
            <div>
              <p className="text-sm text-green-600">Fee Paid (Mess)</p>
              <p className="text-2xl font-bold text-green-700">{getTotalPaid()}</p>
            </div>
          </div>
        </div>
        <div className="bg-red-50 rounded-xl p-4 border border-red-200">
          <div className="flex items-center gap-3">
            <FaTimesCircle className="text-red-600 text-2xl" />
            <div>
              <p className="text-sm text-red-600">Pending Payment</p>
              <p className="text-2xl font-bold text-red-700">{getTotalPending()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search student..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Students</option>
            <option value="paid">Fee Paid</option>
            <option value="pending">Fee Pending</option>
          </select>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Roll No</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Room</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mess Fee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hostel Fee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{student.rollNumber || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{student.fullName || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{student.roomNumber || 'N/A'}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-medium">₹{student.messFee?.amount || 4500}</span>
                      <span className={`text-xs ${student.messFee?.paid ? 'text-green-600' : 'text-red-600'}`}>
                        {student.messFee?.paid ? `Paid on ${student.messFee.paidDate}` : `Due: ${student.messFee?.dueDate || 'End of month'}`}
                      </span>
                      {student.messFee?.odDeduction > 0 && (
                        <span className="text-xs text-orange-600">OD Deduction: ₹{student.messFee.odDeduction}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-medium">₹{student.hostelFee?.amount || 30000}</span>
                      <span className={`text-xs ${student.hostelFee?.paid ? 'text-green-600' : 'text-red-600'}`}>
                        {student.hostelFee?.paid ? `Paid on ${student.hostelFee.paidDate}` : `Due: ${student.hostelFee?.dueDate || 'June 30'}`}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => downloadReceipt(student)}
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <FaDownload size={14} /> Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredStudents.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No students found
          </div>
        )}
      </div>

      {/* Fee Info Note */}
      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <p className="text-sm text-yellow-800">
          <strong>Note:</strong> Mess fee is ₹4,500/month (₹150/day). OD days are automatically deducted from mess fee.
          Hostel fee is ₹30,000/year for standard hostels and ₹45,000/year for premium hostels.
        </p>
      </div>
    </div>
  );
};

export default WardenFeeStatus;