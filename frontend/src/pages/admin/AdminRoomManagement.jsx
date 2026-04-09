import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaBed, FaHome } from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminRoomManagement = () => {
  const [rooms, setRooms] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    roomNumber: '',
    hostelId: '',
    floorId: '',
    capacity: 4,
    isCornerRoom: false
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [hostelsRes, roomsRes] = await Promise.all([
        adminAPI.getAllHostels(),
        adminAPI.getAvailableRooms()
      ]);
      setHostels(hostelsRes.data || []);
      setRooms(roomsRes.data || []);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createRoom(formData);
      toast.success('Room created successfully');
      setShowModal(false);
      setFormData({ roomNumber: '', hostelId: '', floorId: '', capacity: 4, isCornerRoom: false });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create room');
    }
  };

  const getHostelName = (hostelId) => {
    const hostel = hostels.find(h => h.id === hostelId);
    return hostel ? hostel.name : 'Unknown';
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
      <div className="flex justify-between items-center mb-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Room Management</h1>
          <p className="text-gray-500 mt-1">Manage hostel rooms and allocations</p>
        </motion.div>
        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <FaPlus /> Add Room
        </motion.button>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {rooms.map((room, index) => (
          <motion.div
            key={room.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition"
          >
            <div className={`p-4 text-white ${room.status === 'AVAILABLE' ? 'bg-green-500' : room.status === 'FULL' ? 'bg-red-500' : 'bg-orange-500'}`}>
              <div className="flex justify-between items-center">
                <FaBed size={24} />
                <span className="text-xs px-2 py-1 bg-white/20 rounded-full">{room.status}</span>
              </div>
              <h3 className="text-2xl font-bold mt-2">{room.roomNumber}</h3>
            </div>
            <div className="p-4">
              <p className="text-gray-600"><FaHome className="inline mr-2" /> {getHostelName(room.hostelId)}</p>
              <p className="text-gray-600 mt-1">Capacity: {room.capacity} students</p>
              <p className="text-gray-600">Occupied: {room.currentOccupancy || 0}</p>
              {room.isCornerRoom && (
                <span className="inline-block mt-2 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">Corner Room</span>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {rooms.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl shadow-md">
          <FaBed size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500">No rooms created yet</p>
          <button onClick={() => setShowModal(true)} className="mt-4 text-blue-600 hover:underline">
            Create your first room
          </button>
        </div>
      )}

      {/* Add Room Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6"
          >
            <h2 className="text-2xl font-bold mb-4">Add New Room</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Room Number *</label>
                <input
                  type="text"
                  value={formData.roomNumber}
                  onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value.toUpperCase() })}
                  placeholder="e.g., D-101, E-108"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Hostel *</label>
                <select
                  value={formData.hostelId}
                  onChange={(e) => setFormData({ ...formData, hostelId: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Hostel</option>
                  {hostels.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Capacity *</label>
                <select
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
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
                    checked={formData.isCornerRoom}
                    onChange={(e) => setFormData({ ...formData, isCornerRoom: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-gray-700">Corner Room (Larger space)</span>
                </label>
              </div>
              <div className="flex gap-3">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
                  Create Room
                </button>
                <button type="button" onClick={() => {
                  setShowModal(false);
                  setFormData({ roomNumber: '', hostelId: '', floorId: '', capacity: 4, isCornerRoom: false });
                }} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition">
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminRoomManagement;