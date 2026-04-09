import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaCheck, FaTimes, FaClock, FaCalendarAlt, FaComment, FaSyncAlt } from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WardenLeaveRequests = () => {
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [approvedLeaves, setApprovedLeaves] = useState([]);
  const [rejectedLeaves, setRejectedLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      // Fetch real leave data from backend
      const response = await wardenAPI.getAllLeaves();
      const allLeaves = response.data || [];
      
      // Separate leaves by status
      setPendingLeaves(allLeaves.filter(l => l.status === 'PENDING'));
      setApprovedLeaves(allLeaves.filter(l => l.status === 'APPROVED'));
      setRejectedLeaves(allLeaves.filter(l => l.status === 'REJECTED'));
      
    } catch (error) {
      console.error('Failed to fetch leaves:', error);
      toast.error('Failed to fetch leave requests');
      // Initialize empty arrays on error
      setPendingLeaves([]);
      setApprovedLeaves([]);
      setRejectedLeaves([]);
    } finally {
      setLoading(false);
    }
  };

  const approveLeave = async (leaveId) => {
    try {
      await wardenAPI.approveLeave(leaveId, remarks || 'Approved');
      toast.success('Leave approved successfully');
      setSelectedLeave(null);
      setRemarks('');
      fetchLeaves();
    } catch (error) {
      console.error('Failed to approve leave:', error);
      toast.error(error.response?.data?.message || 'Failed to approve leave');
    }
  };

  const rejectLeave = async (leaveId) => {
    if (!remarks) {
      toast.error('Please provide remarks for rejection');
      return;
    }
    try {
      await wardenAPI.rejectLeave(leaveId, remarks);
      toast.success('Leave rejected');
      setSelectedLeave(null);
      setRemarks('');
      fetchLeaves();
    } catch (error) {
      console.error('Failed to reject leave:', error);
      toast.error(error.response?.data?.message || 'Failed to reject leave');
    }
  };

  const refreshData = () => {
    fetchLeaves();
    toast.success('Data refreshed');
  };

  const getLeaveCount = () => pendingLeaves.length;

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
          <h1 className="text-3xl font-bold text-gray-800">Leave Requests</h1>
          <p className="text-gray-500 mt-1">Manage and approve student leave applications</p>
        </motion.div>
        <button
          onClick={refreshData}
          className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
        >
          <FaSyncAlt /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6">
        <div className="flex items-center gap-3">
          <FaClock className="text-orange-600 text-2xl" />
          <div>
            <p className="text-sm text-orange-600">Pending Approvals</p>
            <p className="text-2xl font-bold text-orange-700">{getLeaveCount()}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-6 py-2 font-medium transition ${
            activeTab === 'pending' ? 'border-b-2 border-green-600 text-green-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Pending ({pendingLeaves.length})
        </button>
        <button
          onClick={() => setActiveTab('approved')}
          className={`px-6 py-2 font-medium transition ${
            activeTab === 'approved' ? 'border-b-2 border-green-600 text-green-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Approved ({approvedLeaves.length})
        </button>
        <button
          onClick={() => setActiveTab('rejected')}
          className={`px-6 py-2 font-medium transition ${
            activeTab === 'rejected' ? 'border-b-2 border-green-600 text-green-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Rejected ({rejectedLeaves.length})
        </button>
      </div>

      {/* Pending Leaves */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {pendingLeaves.map((leave) => (
            <motion.div
              key={leave.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{leave.studentName || leave.student?.fullName}</h3>
                  <p className="text-sm text-gray-500">{leave.rollNumber || leave.student?.rollNumber}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => approveLeave(leave.id)}
                    className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition flex items-center gap-2"
                  >
                    <FaCheck /> Approve
                  </button>
                  <button
                    onClick={() => setSelectedLeave(leave)}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition flex items-center gap-2"
                  >
                    <FaTimes /> Reject
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t">
                <div>
                  <p className="text-xs text-gray-500">Leave Period</p>
                  <p className="text-sm font-medium flex items-center gap-1">
                    <FaCalendarAlt size={12} /> {leave.fromDate} to {leave.toDate} ({leave.days || 'N/A'} days)
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Applied On</p>
                  <p className="text-sm font-medium">{leave.appliedOn || leave.createdAt?.split('T')[0]}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-gray-500">Reason</p>
                  <p className="text-sm">{leave.reason}</p>
                </div>
              </div>
            </motion.div>
          ))}
          {pendingLeaves.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl">
              <p className="text-gray-500">No pending leave requests</p>
            </div>
          )}
        </div>
      )}

      {/* Approved Leaves */}
      {activeTab === 'approved' && (
        <div className="space-y-4">
          {approvedLeaves.map((leave) => (
            <div key={leave.id} className="bg-green-50 rounded-xl p-5 border border-green-200">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{leave.studentName || leave.student?.fullName}</h3>
                  <p className="text-sm text-gray-500">{leave.rollNumber || leave.student?.rollNumber}</p>
                </div>
                <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs">Approved</span>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-green-200">
                <div>
                  <p className="text-xs text-gray-500">Leave Period</p>
                  <p className="text-sm">{leave.fromDate} to {leave.toDate} ({leave.days || 'N/A'} days)</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Approved On</p>
                  <p className="text-sm">{leave.approvedOn || leave.updatedAt?.split('T')[0]}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-gray-500">Remarks</p>
                  <p className="text-sm">{leave.remarks || 'Approved'}</p>
                </div>
              </div>
            </div>
          ))}
          {approvedLeaves.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl">
              <p className="text-gray-500">No approved leave requests</p>
            </div>
          )}
        </div>
      )}

      {/* Rejected Leaves */}
      {activeTab === 'rejected' && (
        <div className="space-y-4">
          {rejectedLeaves.map((leave) => (
            <div key={leave.id} className="bg-red-50 rounded-xl p-5 border border-red-200">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{leave.studentName || leave.student?.fullName}</h3>
                  <p className="text-sm text-gray-500">{leave.rollNumber || leave.student?.rollNumber}</p>
                </div>
                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs">Rejected</span>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-red-200">
                <div>
                  <p className="text-xs text-gray-500">Leave Period</p>
                  <p className="text-sm">{leave.fromDate} to {leave.toDate} ({leave.days || 'N/A'} days)</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Rejected On</p>
                  <p className="text-sm">{leave.rejectedOn || leave.updatedAt?.split('T')[0]}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-gray-500">Rejection Reason</p>
                  <p className="text-sm text-red-600">{leave.remarks || leave.rejectionReason}</p>
                </div>
              </div>
            </div>
          ))}
          {rejectedLeaves.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl">
              <p className="text-gray-500">No rejected leave requests</p>
            </div>
          )}
        </div>
      )}

      {/* Reject Modal */}
      {selectedLeave && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6"
          >
            <h2 className="text-2xl font-bold mb-4">Reject Leave Request</h2>
            <p className="text-gray-600 mb-4">
              Rejecting leave for <strong>{selectedLeave.studentName || selectedLeave.student?.fullName}</strong>
            </p>
            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Reason for rejection</label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                rows="3"
                placeholder="Enter reason for rejection..."
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => rejectLeave(selectedLeave.id)} className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition">
                Reject
              </button>
              <button onClick={() => {
                setSelectedLeave(null);
                setRemarks('');
              }} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition">
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default WardenLeaveRequests;