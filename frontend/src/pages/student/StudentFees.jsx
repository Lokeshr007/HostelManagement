import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaMoneyBillWave, FaCheckCircle, FaTimesCircle, FaDownload, FaEye } from 'react-icons/fa';
import { studentAPI } from '../../services/api';
import toast from 'react-hot-toast';

const StudentFees = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPaid: 0,
    totalPending: 0,
    totalAmount: 0
  });

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    try {
      const response = await studentAPI.getMyFees();
      const data = response.data || [];
      setFees(data);
      
      const totalPaid = data.filter(f => f.paid).reduce((sum, f) => sum + f.amount, 0);
      const totalPending = data.filter(f => !f.paid).reduce((sum, f) => sum + f.amount, 0);
      
      setStats({
        totalPaid,
        totalPending,
        totalAmount: totalPaid + totalPending
      });
    } catch (error) {
      toast.error('Failed to fetch fee details');
    } finally {
      setLoading(false);
    }
  };

  const downloadReceipt = async (feeId) => {
    try {
      await studentAPI.downloadReceipt(feeId);
      toast.success('Receipt downloading...');
    } catch (error) {
      toast.error('Failed to download receipt');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold text-gray-800">Fee Status</h1>
        <p className="text-gray-500 mt-1">View your fee payment history and status</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
          <div className="flex items-center gap-3">
            <FaMoneyBillWave className="text-blue-600 text-2xl" />
            <div>
              <p className="text-sm text-blue-600">Total Amount</p>
              <p className="text-2xl font-bold text-blue-700">₹{stats.totalAmount.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <div className="flex items-center gap-3">
            <FaCheckCircle className="text-green-600 text-2xl" />
            <div>
              <p className="text-sm text-green-600">Amount Paid</p>
              <p className="text-2xl font-bold text-green-700">₹{stats.totalPaid.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="bg-red-50 rounded-xl p-4 border border-red-200">
          <div className="flex items-center gap-3">
            <FaTimesCircle className="text-red-600 text-2xl" />
            <div>
              <p className="text-sm text-red-600">Pending Amount</p>
              <p className="text-2xl font-bold text-red-700">₹{stats.totalPending.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Fee Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fee Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {fees.map((fee) => (
                <tr key={fee.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{fee.feeType === 'MESS_FEE' ? 'Mess Fee' : 'Hostel Fee'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {fee.month ? `${fee.month}/${fee.year}` : `Year ${fee.year}`}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">₹{fee.amount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{fee.dueDate}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      fee.paid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {fee.paid ? 'Paid' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {fee.paid && (
                      <button onClick={() => downloadReceipt(fee.id)} className="text-blue-600 hover:text-blue-800">
                        <FaDownload />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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

export default StudentFees;