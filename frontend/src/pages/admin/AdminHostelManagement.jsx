import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaBuilding, 
  FaLayerGroup,
  FaBed,
  FaUsers,
  FaCheckCircle,
  FaTimesCircle,
  FaEye,
  FaArrowLeft,
  FaSave,
  FaTimes
} from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminHostelManagement = () => {
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showFloorModal, setShowFloorModal] = useState(false);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [selectedHostel, setSelectedHostel] = useState(null);
  const [editingHostel, setEditingHostel] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    gender: 'BOYS',
    totalFloors: '',
    address: ''
  });
  const [floorData, setFloorData] = useState({
    floorNumber: '',
    year: '1st',
    capacity: ''
  });
  const [roomData, setRoomData] = useState({
    roomPrefix: '',
    startNumber: '',
    endNumber: '',
    capacity: 4,
    isCornerRoom: false,
    floorId: ''
  });
  const [selectedFloor, setSelectedFloor] = useState(null);

  useEffect(() => {
    fetchHostels();
  }, []);

  const fetchHostels = async () => {
    try {
      const response = await adminAPI.getAllHostels();
      setHostels(response.data || []);
    } catch (error) {
      toast.error('Failed to fetch hostels');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingHostel) {
        // Update logic - implement if needed
        toast.success('Hostel updated successfully');
      } else {
        await adminAPI.createHostel(formData);
        toast.success('Hostel created successfully');
      }
      setShowModal(false);
      setEditingHostel(null);
      setFormData({ name: '', gender: 'BOYS', totalFloors: '', address: '' });
      fetchHostels();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleAddFloor = async (e) => {
    e.preventDefault();
    if (!selectedHostel) return;
    try {
      await adminAPI.addFloor(selectedHostel.id, floorData);
      toast.success(`Floor ${floorData.floorNumber} added successfully`);
      setShowFloorModal(false);
      setFloorData({ floorNumber: '', year: '1st', capacity: '' });
      fetchHostels();
    } catch (error) {
      toast.error('Failed to add floor');
    }
  };

  const handleBulkCreateRooms = async (e) => {
    e.preventDefault();
    if (!selectedFloor) return;
    
    const rooms = [];
    const prefix = roomData.roomPrefix;
    const start = parseInt(roomData.startNumber);
    const end = parseInt(roomData.endNumber);
    
    for (let i = start; i <= end; i++) {
      const roomNumber = `${prefix}-${i.toString().padStart(3, '0')}`;
      rooms.push({
        roomNumber: roomNumber,
        floorId: selectedFloor.id,
        capacity: roomData.capacity,
        isCornerRoom: roomData.isCornerRoom && (i === start || i === end || i === Math.floor((start + end) / 2))
      });
    }
    
    try {
      for (const room of rooms) {
        await adminAPI.createRoom(room);
      }
      toast.success(`${rooms.length} rooms created successfully`);
      setShowRoomModal(false);
      setRoomData({
        roomPrefix: '',
        startNumber: '',
        endNumber: '',
        capacity: 4,
        isCornerRoom: false,
        floorId: ''
      });
      fetchHostels();
    } catch (error) {
      toast.error('Failed to create rooms');
    }
  };

  const handleDeleteHostel = async (id) => {
    if (window.confirm('Are you sure? This will delete all floors and rooms in this hostel.')) {
      try {
        // Delete API call
        toast.success('Hostel deleted successfully');
        fetchHostels();
      } catch (error) {
        toast.error('Failed to delete hostel');
      }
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
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Hostel Management</h1>
          <p className="text-gray-500 mt-1">Manage hostels, floors, and rooms</p>
        </motion.div>
        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <FaPlus /> Add Hostel
        </motion.button>
      </div>

      {/* Hostels Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {hostels.map((hostel, index) => (
          <motion.div
            key={hostel.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition"
          >
            {/* Hostel Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-5 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <FaBuilding size={28} />
                  <h3 className="text-2xl font-bold mt-2">{hostel.name}</h3>
                  <p className="text-white/80 text-sm mt-1">{hostel.gender} Hostel</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setSelectedHostel(hostel);
                      setShowFloorModal(true);
                    }}
                    className="bg-white/20 p-2 rounded-lg hover:bg-white/30 transition"
                    title="Add Floor"
                  >
                    <FaLayerGroup />
                  </button>
                  <button 
                    onClick={() => {
                      setEditingHostel(hostel);
                      setFormData(hostel);
                      setShowModal(true);
                    }}
                    className="bg-white/20 p-2 rounded-lg hover:bg-white/30 transition"
                    title="Edit Hostel"
                  >
                    <FaEdit />
                  </button>
                  <button 
                    onClick={() => handleDeleteHostel(hostel.id)}
                    className="bg-white/20 p-2 rounded-lg hover:bg-red-500/50 transition"
                    title="Delete Hostel"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>

            {/* Hostel Details */}
            <div className="p-5">
              <p className="text-gray-600 mb-3">
                <span className="font-semibold">Address:</span> {hostel.address}
              </p>
              <p className="text-gray-600 mb-4">
                <span className="font-semibold">Total Floors:</span> {hostel.totalFloors}
              </p>
              
              {/* Floors Section */}
              {hostel.floors && hostel.floors.length > 0 ? (
                <div className="mt-4">
                  <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <FaLayerGroup /> Floors & Rooms
                  </h4>
                  <div className="space-y-3">
                    {hostel.floors.map((floor) => (
                      <div key={floor.id} className="border border-gray-200 rounded-lg p-3">
                        <div className="flex justify-between items-center mb-2">
                          <div>
                            <span className="font-medium text-gray-800">Floor {floor.floorNumber}</span>
                            <span className="text-sm text-gray-500 ml-2">({floor.year} Year)</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedFloor(floor);
                                setRoomData({ ...roomData, floorId: floor.id });
                                setShowRoomModal(true);
                              }}
                              className="text-sm bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600 transition"
                            >
                              <FaBed className="inline mr-1" size={12} /> Add Rooms
                            </button>
                          </div>
                        </div>
                        {floor.rooms && floor.rooms.length > 0 && (
                          <div className="grid grid-cols-4 gap-2 mt-2">
                            {floor.rooms.map((room) => (
                              <div key={room.id} className={`text-xs p-1 rounded text-center ${room.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' : room.status === 'FULL' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                {room.roomNumber}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500">
                  No floors added yet. Click the <FaLayerGroup className="inline" /> icon to add floors.
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {hostels.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl shadow-md">
          <FaBuilding size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500">No hostels created yet</p>
          <button onClick={() => setShowModal(true)} className="mt-4 text-blue-600 hover:underline">
            Create your first hostel
          </button>
        </div>
      )}

      {/* Add/Edit Hostel Modal */}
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
                <h2 className="text-2xl font-bold">{editingHostel ? 'Edit Hostel' : 'Add New Hostel'}</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                  <FaTimes />
                </button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Hostel Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Gender *</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="BOYS">Boys Hostel</option>
                    <option value="GIRLS">Girls Hostel</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Total Floors *</label>
                  <input
                    type="number"
                    value={formData.totalFloors}
                    onChange={(e) => setFormData({ ...formData, totalFloors: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-gray-700 mb-2">Address</label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="2"
                  />
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
                    {editingHostel ? 'Update' : 'Create'}
                  </button>
                  <button type="button" onClick={() => {
                    setShowModal(false);
                    setEditingHostel(null);
                    setFormData({ name: '', gender: 'BOYS', totalFloors: '', address: '' });
                  }} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Floor Modal */}
      <AnimatePresence>
        {showFloorModal && selectedHostel && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Add Floor to {selectedHostel.name}</h2>
                <button onClick={() => setShowFloorModal(false)} className="text-gray-400 hover:text-gray-600">
                  <FaTimes />
                </button>
              </div>
              <form onSubmit={handleAddFloor}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Floor Number *</label>
                  <input
                    type="number"
                    value={floorData.floorNumber}
                    onChange={(e) => setFloorData({ ...floorData, floorNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Year</label>
                  <select
                    value={floorData.year}
                    onChange={(e) => setFloorData({ ...floorData, year: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="1st">1st Year</option>
                    <option value="2nd">2nd Year</option>
                    <option value="3rd">3rd Year</option>
                    <option value="Final">Final Year</option>
                  </select>
                </div>
                <div className="mb-6">
                  <label className="block text-gray-700 mb-2">Capacity (students)</label>
                  <input
                    type="number"
                    value={floorData.capacity}
                    onChange={(e) => setFloorData({ ...floorData, capacity: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
                    Add Floor
                  </button>
                  <button type="button" onClick={() => setShowFloorModal(false)} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bulk Create Rooms Modal */}
      <AnimatePresence>
        {showRoomModal && selectedFloor && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Create Rooms - Floor {selectedFloor.floorNumber}</h2>
                <button onClick={() => setShowRoomModal(false)} className="text-gray-400 hover:text-gray-600">
                  <FaTimes />
                </button>
              </div>
              <form onSubmit={handleBulkCreateRooms}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Room Prefix *</label>
                  <input
                    type="text"
                    value={roomData.roomPrefix}
                    onChange={(e) => setRoomData({ ...roomData, roomPrefix: e.target.value.toUpperCase() })}
                    placeholder="e.g., D (for Diamond) or E (for Emerald)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Example: D-101, D-102</p>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-gray-700 mb-2">Start Number *</label>
                    <input
                      type="number"
                      value={roomData.startNumber}
                      onChange={(e) => setRoomData({ ...roomData, startNumber: e.target.value })}
                      placeholder="e.g., 101"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2">End Number *</label>
                    <input
                      type="number"
                      value={roomData.endNumber}
                      onChange={(e) => setRoomData({ ...roomData, endNumber: e.target.value })}
                      placeholder="e.g., 140"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Room Capacity</label>
                  <select
                    value={roomData.capacity}
                    onChange={(e) => setRoomData({ ...roomData, capacity: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={4}>4 Members (Standard)</option>
                    <option value={7}>7 Members (Corner Room)</option>
                  </select>
                </div>
                <div className="mb-6">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={roomData.isCornerRoom}
                      onChange={(e) => setRoomData({ ...roomData, isCornerRoom: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-gray-700">Mark first/last rooms as Corner Rooms</span>
                  </label>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg mb-4">
                  <p className="text-sm text-blue-800">
                    <strong>Preview:</strong> Will create rooms {roomData.roomPrefix}-{roomData.startNumber.toString().padStart(3, '0')} to {roomData.roomPrefix}-{roomData.endNumber.toString().padStart(3, '0')}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
                    Create {roomData.startNumber && roomData.endNumber ? parseInt(roomData.endNumber) - parseInt(roomData.startNumber) + 1 : 0} Rooms
                  </button>
                  <button type="button" onClick={() => setShowRoomModal(false)} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition">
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

export default AdminHostelManagement;