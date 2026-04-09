import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaClipboardList, 
  FaPlus, 
  FaSearch, 
  FaCheck, 
  FaTimes, 
  FaCalendarAlt, 
  FaSyncAlt, 
  FaFilter,
  FaFileAlt,
  FaClock
} from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const ODManagement = () => {
  const [odRecords, setOdRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState('ALL'); // ALL, PENDING, APPROVED, REJECTED
  
  const [formData, setFormData] = useState({
    studentId: '',
    fromDate: '',
    toDate: '',
    reason: ''
  });

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = filter !== 'ALL' ? { status: filter } : {};
      const [recordsRes, studentsRes] = await Promise.all([
        wardenAPI.getODRecords(params),
        wardenAPI.getMyStudents()
      ]);
      
      setOdRecords(recordsRes.data || []);
      setStudents(studentsRes.data || []);
    } catch (error) {
      console.error('Failed to fetch OD data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkOD = async (e) => {
    e.preventDefault();
    if (!formData.studentId || !formData.fromDate || !formData.toDate || !formData.reason) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      await wardenAPI.markOD({
        studentId: parseInt(formData.studentId),
        fromDate: formData.fromDate,
        toDate: formData.toDate,
        reason: formData.reason
      });
      toast.success('OD marked successfully');
      setShowAddModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Failed to mark OD:', error);
      toast.error(error.response?.data?.message || 'Failed to mark OD');
    }
  };

  const approveODRecord = async (id) => {
    try {
      await wardenAPI.approveOD(id);
      toast.success('OD record approved');
      fetchData();
    } catch (error) {
      console.error('Failed to approve OD:', error);
      toast.error('Failed to approve OD');
    }
  };

  const rejectODRecord = async (id) => {
    try {
      await wardenAPI.rejectOD(id);
      toast.success('OD record rejected');
      fetchData();
    } catch (error) {
      console.error('Failed to reject OD:', error);
      toast.error('Failed to reject OD');
    }
  };

  const resetForm = () => {
    setFormData({
      studentId: '',
      fromDate: '',
      toDate: '',
      reason: ''
    });
  };

  const filteredRecords = odRecords.filter(record => 
    record.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.rollNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && odRecords.length === 0) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-all duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">OD Management</h1>
          <p className="mt-2 text-sm text-gray-600">Manage and approve student On-Duty requests</p>
        </motion.div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            className="p-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-all shadow-sm active:scale-95"
            title="Refresh"
          >
            <FaSyncAlt className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all shadow-md hover:shadow-lg active:scale-95 font-semibold"
          >
            <FaPlus /> Mark OD
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Requests', value: odRecords.length, icon: <FaClipboardList />, color: 'bg-blue-500' },
          { label: 'Pending', value: odRecords.filter(r => r.status === 'PENDING').length, icon: <FaClock />, color: 'bg-orange-500' },
          { label: 'Approved', value: odRecords.filter(r => r.status === 'APPROVED').length, icon: <FaCheck />, color: 'bg-green-500' },
          { label: 'Rejected', value: odRecords.filter(r => r.status === 'REJECTED').length, icon: <FaTimes />, color: 'bg-red-500' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-5"
          >
            <div className={`${stat.color} p-4 rounded-2xl text-white shadow-lg`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or roll number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all shadow-sm"
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-1 w-full md:w-auto">
            <FaFilter className="text-gray-400 mr-2 shrink-0" />
            {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
                  filter === status 
                    ? 'bg-green-600 text-white shadow-md' 
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-green-500 hover:text-green-600'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/80">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Student</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Roll Number</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Period</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Reason</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100 text-center">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              <AnimatePresence mode="popLayout">
                {filteredRecords.map((record) => (
                  <motion.tr
                    key={record.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="hover:bg-green-50/30 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-sm">
                          {record.studentName?.charAt(0)}
                        </div>
                        <span className="font-semibold text-gray-900 truncate max-w-[150px]">{record.studentName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-600">{record.rollNumber}</td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 flex flex-col">
                        <span className="flex items-center gap-1.5"><FaCalendarAlt size={10} className="text-gray-400"/> {record.fromDate}</span>
                        <span className="text-gray-400 text-[10px] ml-4 font-bold">to</span>
                        <span className="flex items-center gap-1.5"><FaCalendarAlt size={10} className="text-gray-400"/> {record.toDate}</span>
                      </div>
                      <span className="text-[10px] font-bold text-green-600 mt-1 inline-block bg-green-100 px-1.5 rounded uppercase">
                        {record.totalDays} Days
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600 line-clamp-2 max-w-[200px]" title={record.reason}>
                        {record.reason}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold tracking-tight shadow-sm ${
                        record.status === 'APPROVED' ? 'bg-green-100 text-green-700 border border-green-200' :
                        record.status === 'REJECTED' ? 'bg-red-100 text-red-700 border border-red-200' :
                        'bg-orange-100 text-orange-700 border border-orange-200'
                      }`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        {record.status === 'PENDING' ? (
                          <>
                            <button
                              onClick={() => approveODRecord(record.id)}
                              className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-600 hover:text-white transition-all active:scale-90 shadow-sm"
                              title="Approve"
                            >
                              <FaCheck size={14} />
                            </button>
                            <button
                              onClick={() => rejectODRecord(record.id)}
                              className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all active:scale-90 shadow-sm"
                              title="Reject"
                            >
                              <FaTimes size={14} />
                            </button>
                          </>
                        ) : (
                          <div className="p-2 bg-gray-50 text-gray-400 rounded-lg opacity-50 cursor-not-allowed">
                            <FaFileAlt size={14} />
                          </div>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          
          {filteredRecords.length === 0 && (
            <div className="py-20 flex flex-col items-center justify-center text-gray-400 bg-gray-50/30">
              <FaClipboardList size={64} className="mb-4 opacity-20" />
              <p className="text-xl font-semibold opacity-40">No entries found</p>
              <p className="text-sm opacity-30 mt-1">Try adjusting your filters or search criteria</p>
            </div>
          )}
        </div>
      </div>

      {/* Mark OD Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] px-4 overflow-y-auto pt-20 pb-10">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl max-w-xl w-full p-8 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-green-600"></div>
              
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Mark On-Duty</h2>
                  <p className="text-sm text-gray-500 mt-1 font-medium">Record a new OD entry for a student</p>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors bg-gray-100 hover:bg-red-50 rounded-full active:scale-90"
                >
                  <FaTimes size={20} />
                </button>
              </div>

              <form onSubmit={handleMarkOD} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Select Student</label>
                  <select
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium"
                    required
                  >
                    <option value="">Search student from your floor...</option>
                    {students.map(student => (
                      <option key={student.id} value={student.id}>
                        {student.fullName} ({student.rollNumber}) {student.roomNumber ? `- Room ${student.roomNumber}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">From Date</label>
                    <div className="relative">
                      <FaCalendarAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="date"
                        value={formData.fromDate}
                        onChange={(e) => setFormData({ ...formData, fromDate: e.target.value })}
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">To Date</label>
                    <div className="relative">
                      <FaCalendarAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="date"
                        value={formData.toDate}
                        onChange={(e) => setFormData({ ...formData, toDate: e.target.value })}
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Reason/Event Name</label>
                  <textarea
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium min-h-[100px]"
                    placeholder="Enter event name or reason for OD..."
                    required
                  ></textarea>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-green-600 text-white py-4 rounded-2xl hover:bg-green-700 transition-all shadow-lg hover:shadow-xl active:scale-[0.98] font-bold text-lg"
                  >
                    Confirm Entry
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-2xl hover:bg-gray-200 transition-all active:scale-[0.98] font-bold text-lg"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ODManagement;
