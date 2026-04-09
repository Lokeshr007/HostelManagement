import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaUserShield, 
  FaBuilding,
  FaTimes,
  FaSave,
  FaUserCheck,
  FaPhone,
  FaIdCard,
  FaLayerGroup
} from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminWardenManagement = () => {
  const [wardens, setWardens] = useState([]);
  const [floors, setFloors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [editingWarden, setEditingWarden] = useState(null);
  const [selectedWarden, setSelectedWarden] = useState(null);
  const [wardenAssignments, setWardenAssignments] = useState({});
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    password: ''
  });
  const [assignmentData, setAssignmentData] = useState({
    wardenId: '',
    floorId: '',
    designation: 'Deputy Warden'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [wardensRes, floorsRes] = await Promise.all([
        adminAPI.getAllWardens(),
        adminAPI.getAllFloors()
      ]);
      setWardens(wardensRes.data || []);
      setFloors(floorsRes.data || []);
      
      // Fetch assignments for each warden
      const assignmentsMap = {};
      for (const warden of (wardensRes.data || [])) {
        try {
          const assignmentsRes = await adminAPI.getWardenAssignedFloors(warden.id);
          assignmentsMap[warden.id] = assignmentsRes.data || [];
        } catch (err) {
          assignmentsMap[warden.id] = [];
        }
      }
      setWardenAssignments(assignmentsMap);
    } catch (error) {
      toast.error('Failed to fetch data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingWarden) {
        await adminAPI.updateWarden(editingWarden.id, formData);
        toast.success('Warden updated successfully');
      } else {
        await adminAPI.createWarden(formData);
        toast.success('Warden created successfully');
      }
      setShowModal(false);
      setEditingWarden(null);
      setFormData({ fullName: '', phone: '', password: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.assignWardenToFloor(assignmentData);
      toast.success('Warden assigned to floor successfully');
      setShowAssignModal(false);
      setAssignmentData({ wardenId: '', floorId: '', designation: 'Deputy Warden' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Assignment failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this warden? This will remove all assignments.')) {
      try {
        await adminAPI.deleteWarden(id);
        toast.success('Warden deleted successfully');
        fetchData();
      } catch (error) {
        toast.error('Failed to delete warden');
      }
    }
  };

  const openAssignModal = (warden) => {
    setSelectedWarden(warden);
    setAssignmentData({ ...assignmentData, wardenId: warden.id });
    setShowAssignModal(true);
  };

  const getFloorInfo = (floorId) => {
    const floor = floors.find(f => f.id === floorId);
    if (!floor) return null;
    return {
      floorNumber: floor.floorNumber,
      hostelName: floor.hostel?.name || 'Unknown',
      year: floor.year
    };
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
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Warden Management</h1>
          <p className="text-gray-500 mt-1">Manage hostel wardens and floor assignments</p>
        </motion.div>
        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <FaPlus /> Add Warden
        </motion.button>
      </div>

      {/* Wardens Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {wardens.map((warden, index) => {
          const assignments = wardenAssignments[warden.id] || [];
          return (
            <motion.div
              key={warden.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-green-600 to-teal-600 p-5 text-white">
                <div className="flex justify-between items-start">
                  <div>
                    <FaUserShield size={28} />
                    <h3 className="text-xl font-bold mt-2">{warden.fullName}</h3>
                    <p className="text-white/80 text-sm">Staff ID: {warden.staffId}</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        setEditingWarden(warden);
                        setFormData({
                          fullName: warden.fullName,
                          phone: warden.phone,
                          password: ''
                        });
                        setShowModal(true);
                      }}
                      className="bg-white/20 p-2 rounded-lg hover:bg-white/30 transition"
                      title="Edit Warden"
                    >
                      <FaEdit />
                    </button>
                    <button 
                      onClick={() => handleDelete(warden.id)}
                      className="bg-white/20 p-2 rounded-lg hover:bg-red-500/50 transition"
                      title="Delete Warden"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-5">
                <div className="flex items-center gap-2 text-gray-600 mb-3">
                  <FaPhone size={14} />
                  <span className="text-sm">{warden.phone || 'No phone'}</span>
                </div>
                
                {/* Assignments */}
                <div className="mt-4">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-semibold text-gray-700 flex items-center gap-2">
                      <FaLayerGroup /> Assigned Floors
                    </h4>
                    <button
                      onClick={() => openAssignModal(warden)}
                      className="text-sm bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 transition"
                    >
                      + Assign Floor
                    </button>
                  </div>
                  
                  {assignments.length > 0 ? (
                    <div className="space-y-2">
                      {assignments.map((assignment) => {
                        const floorInfo = getFloorInfo(assignment.floorId);
                        return (
                          <div key={assignment.id} className="bg-gray-50 rounded-lg p-3">
                            <div className="flex justify-between items-center">
                              <div>
                                <p className="font-medium text-gray-800">
                                  {floorInfo?.hostelName} - Floor {floorInfo?.floorNumber}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {floorInfo?.year} Year • {assignment.designation}
                                </p>
                              </div>
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                                Active
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500 text-sm border border-dashed rounded-lg">
                      No floors assigned yet
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {wardens.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl shadow-md">
          <FaUserShield size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500">No wardens created yet</p>
          <button onClick={() => setShowModal(true)} className="mt-4 text-blue-600 hover:underline">
            Create your first warden
          </button>
        </div>
      )}

      {/* Add/Edit Warden Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">{editingWarden ? 'Edit Warden' : 'Add New Warden'}</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                  <FaTimes />
                </button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Full Name *</label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-gray-700 mb-2">
                    {editingWarden ? 'New Password (leave blank to keep current)' : 'Password *'}
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required={!editingWarden}
                  />
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
                    {editingWarden ? 'Update' : 'Create'}
                  </button>
                  <button type="button" onClick={() => {
                    setShowModal(false);
                    setEditingWarden(null);
                    setFormData({ fullName: '', phone: '', password: '' });
                  }} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Assign Floor Modal */}
      <AnimatePresence>
        {showAssignModal && selectedWarden && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Assign Floor to {selectedWarden.fullName}</h2>
                <button onClick={() => setShowAssignModal(false)} className="text-gray-400 hover:text-gray-600">
                  <FaTimes />
                </button>
              </div>
              <form onSubmit={handleAssign}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Select Floor *</label>
                  <select
                    value={assignmentData.floorId}
                    onChange={(e) => setAssignmentData({ ...assignmentData, floorId: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a floor</option>
                    {floors.map(floor => (
                      <option key={floor.id} value={floor.id}>
                        {floor.hostel?.name} - Floor {floor.floorNumber} ({floor.year} Year)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-6">
                  <label className="block text-gray-700 mb-2">Designation</label>
                  <select
                    value={assignmentData.designation}
                    onChange={(e) => setAssignmentData({ ...assignmentData, designation: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Deputy Warden">Deputy Warden</option>
                    <option value="Associate Warden">Associate Warden</option>
                    <option value="Chief Warden">Chief Warden</option>
                    <option value="Full Time Warden">Full Time Warden</option>
                  </select>
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
                    Assign Floor
                  </button>
                  <button type="button" onClick={() => setShowAssignModal(false)} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition">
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

export default AdminWardenManagement;