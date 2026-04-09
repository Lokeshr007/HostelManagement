import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaClipboardList, FaCheck, FaTimes, FaSearch, FaHistory } from 'react-icons/fa';
import { studentAPI } from '../../services/api';
import toast from 'react-hot-toast';

const StudentODRecords = () => {
  const [odRecords, setOdRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchODRecords();
  }, []);

  const fetchODRecords = async () => {
    setLoading(true);
    try {
      const response = await studentAPI.getODRecords();
      setOdRecords(response.data || []);
    } catch (error) {
      console.error('Failed to fetch OD records:', error);
      toast.error('Failed to load OD record history');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'APPROVED': return 'bg-green-100 text-green-700';
      case 'REJECTED': return 'bg-red-100 text-red-700';
      default: return 'bg-orange-100 text-orange-700';
    }
  };

  if (loading) return <div className="flex justify-center p-20 text-green-600"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-black text-gray-900 tracking-tight">On-Duty Records</h1>
        <p className="mt-2 text-gray-500 font-medium">View and track your On-Duty applications</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Entry Date</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Period</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Reason / Event</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {odRecords.map((record, index) => (
                <motion.tr
                  key={record.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-gray-50/10 transition"
                >
                  <td className="px-8 py-6 text-sm font-bold text-gray-900">{record.entryDate}</td>
                  <td className="px-8 py-6">
                    <div className="text-sm font-medium text-gray-900">
                      {record.fromDate} to {record.toDate}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-sm text-gray-600">{record.reason}</td>
                  <td className="px-8 py-6 text-center">
                    <span className={`px-4 py-1.5 rounded-full text-xs font-black tracking-tight ${getStatusColor(record.status)}`}>
                      {record.status}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {odRecords.length === 0 && (
            <div className="text-center py-32 text-gray-400 bg-gray-50/30">
              <FaClipboardList size={64} className="mx-auto mb-6 opacity-10" />
              <p className="text-xl font-bold opacity-30 tracking-tight">No OD records found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentODRecords;
