import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaBed, FaUsers, FaPlus, FaExchangeAlt, FaSignOutAlt, FaSyncAlt } from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WardenRoomManagement = () => {
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [showVacateModal, setShowVacateModal] = useState(false);
  const [vacateStudent, setVacateStudent] = useState(null);
  const [wardenInfo, setWardenInfo] = useState({
    floorId: null,
    hostelName: '',
    floorNumber: ''
  });

  useEffect(() => {
    // Get warden info from localStorage (set during login)
    const floorId = localStorage.getItem('wardenFloorId');
    const hostelName = localStorage.getItem('wardenHostel') || 'Your Hostel';
    const floorNumber = localStorage.getItem('assignedFloor') || 'Your Floor';
    
    setWardenInfo({
      floorId: floorId ? parseInt(floorId) : null,
      hostelName,
      floorNumber
    });
    
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch rooms using warden API
      let roomsData = [];
      try {
        const roomsResponse = await wardenAPI.getMyRooms();
        roomsData = roomsResponse.data || [];
      } catch (error) {
        console.error('Error fetching rooms:', error);
        roomsData = [];
      }
      
      // Calculate room status
      const roomsWithStatus = roomsData.map(room => ({
        ...room,
        currentOccupancy: room.currentOccupancy || 0,
        capacity: room.capacity || 4,
        status: room.currentOccupancy >= (room.capacity || 4) ? 'FULL' : 
                room.currentOccupancy > 0 ? 'AVAILABLE' : 'EMPTY'
      }));
      setRooms(roomsWithStatus);

      // Fetch students using warden API
      try {
        const studentsResponse = await wardenAPI.getMyStudents();
        setStudents(studentsResponse.data || []);
      } catch (error) {
        console.error('Error fetching students:', error);
        setStudents([]);
      }
      
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to fetch room data');
    } finally {
      setLoading(false);
    }
  };

  const allocateRoom = async () => {
    if (!selectedRoom || !selectedStudent) {
      toast.error('Please select both room and student');
      return;
    }
    try {
      await wardenAPI.allocateRoom({ 
        studentId: parseInt(selectedStudent), 
        roomNumber: selectedRoom 
      });
      toast.success(`Room ${selectedRoom} allocated successfully`);
      setShowAllocateModal(false);
      setSelectedRoom(null);
      setSelectedStudent('');
      fetchData();
    } catch (error) {
      console.error('Failed to allocate room:', error);
      toast.error(error.response?.data?.message || 'Failed to allocate room');
    }
  };

  const vacateRoom = async () => {
    if (!vacateStudent) return;
    try {
      await wardenAPI.vacateRoom(vacateStudent.id);
      toast.success(`Room vacated for ${vacateStudent.fullName}`);
      setShowVacateModal(false);
      setVacateStudent(null);
      fetchData();
    } catch (error) {
      console.error('Failed to vacate room:', error);
      toast.error(error.response?.data?.message || 'Failed to vacate room');
    }
  };

  const shiftRoom = async (studentId, newRoom) => {
    if (!newRoom || newRoom.trim() === '') {
      toast.error('Please enter a valid room number');
      return;
    }
    try {
      await wardenAPI.shiftRoom(studentId, newRoom.toUpperCase());
      toast.success(`Student shifted to ${newRoom.toUpperCase()}`);
      fetchData();
    } catch (error) {
      console.error('Failed to shift student:', error);
      toast.error(error.response?.data?.message || 'Failed to shift student');
    }
  };

  const getAvailableStudents = () => {
    return students.filter(s => !s.roomNumber);
  };

  const getStudentsInRoom = (roomNumber) => {
    return students.filter(s => s.roomNumber === roomNumber);
  };

  const refreshData = () => {
    fetchData();
    toast.success('Data refreshed');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Room Management</h1>
          <p className="text-gray-500 mt-1">
            Manage rooms for {wardenInfo.hostelName} - {wardenInfo.floorNumber}
          </p>
        </motion.div>
        <div className="flex gap-2">
          <button
            onClick={refreshData}
            className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
          >
            <FaSyncAlt /> Refresh
          </button>
          <button
            onClick={() => setShowAllocateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <FaPlus /> Allocate Room
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
          <p className="text-2xl font-bold text-blue-600">{rooms.length}</p>
          <p className="text-sm text-gray-600">Total Rooms</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <p className="text-2xl font-bold text-green-600">{rooms.filter(r => r.status === 'AVAILABLE').length}</p>
          <p className="text-sm text-gray-600">Available Rooms</p>
        </div>
        <div className="bg-red-50 rounded-xl p-4 border border-red-200">
          <p className="text-2xl font-bold text-red-600">{rooms.filter(r => r.status === 'FULL').length}</p>
          <p className="text-sm text-gray-600">Full Rooms</p>
        </div>
        <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
          <p className="text-2xl font-bold text-purple-600">{getAvailableStudents().length}</p>
          <p className="text-sm text-gray-600">Unallocated Students</p>
        </div>
      </div>

      {/* Rooms Grid */}
      {rooms.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-md">
          <FaBed size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500">No rooms found for your floor</p>
          <p className="text-sm text-gray-400 mt-1">Please contact admin to add rooms</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {rooms.map((room, index) => (
            <motion.div
              key={room.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition border-l-4 ${
                room.status === 'FULL' ? 'border-red-500' : 
                room.status === 'AVAILABLE' ? 'border-green-500' : 'border-yellow-500'
              }`}
            >
              <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <FaBed size={24} className="text-gray-500" />
                    <h3 className="text-2xl font-bold text-gray-800 mt-1">{room.roomNumber}</h3>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    room.status === 'FULL' ? 'bg-red-100 text-red-700' : 
                    room.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {room.status}
                  </span>
                </div>
                
                <div className="space-y-2 mb-4">
                  <p className="text-gray-600 text-sm flex items-center gap-2">
                    <FaUsers className="text-gray-400" /> 
                    Occupancy: {room.currentOccupancy || 0}/{room.capacity || 4}
                  </p>
                  {room.isCornerRoom && (
                    <p className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded inline-block">Corner Room</p>
                  )}
                </div>

                {/* Students in this room */}
                <div className="mt-3">
                  <p className="text-xs font-semibold text-gray-500 mb-2">RESIDENTS:</p>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {getStudentsInRoom(room.roomNumber).map(student => (
                      <div key={student.id} className="flex justify-between items-center text-sm">
                        <span className="truncate">{student.fullName}</span>
                        <div className="flex gap-1">
                          <button 
                            onClick={() => {
                              const newRoom = prompt('Enter new room number:', student.roomNumber);
                              if (newRoom && newRoom !== student.roomNumber) shiftRoom(student.id, newRoom);
                            }}
                            className="text-blue-500 hover:text-blue-700"
                            title="Shift to another room"
                          >
                            <FaExchangeAlt size={12} />
                          </button>
                          <button 
                            onClick={() => {
                              setVacateStudent(student);
                              setShowVacateModal(true);
                            }}
                            className="text-red-500 hover:text-red-700"
                            title="Vacate room"
                          >
                            <FaSignOutAlt size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {getStudentsInRoom(room.roomNumber).length === 0 && (
                      <p className="text-xs text-gray-400 italic">No residents</p>
                    )}
                  </div>
                </div>

                {/* Vacant slots */}
                {(room.currentOccupancy || 0) < (room.capacity || 4) && (
                  <button
                    onClick={() => {
                      setSelectedRoom(room.roomNumber);
                      setShowAllocateModal(true);
                    }}
                    className="mt-3 w-full text-sm bg-green-500 text-white py-1 rounded hover:bg-green-600 transition"
                  >
                    + Allocate Student
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Allocate Room Modal */}
      {showAllocateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6"
          >
            <h2 className="text-2xl font-bold mb-4">Allocate Room</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Select Room</label>
                <select
                  value={selectedRoom || ''}
                  onChange={(e) => setSelectedRoom(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Select a room</option>
                  {rooms.filter(r => r.status !== 'FULL').map(room => (
                    <option key={room.id} value={room.roomNumber}>
                      {room.roomNumber} ({room.currentOccupancy || 0}/{room.capacity || 4} occupied)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Select Student</label>
                <select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Select a student</option>
                  {getAvailableStudents().map(student => (
                    <option key={student.id} value={student.id}>
                      {student.fullName} ({student.rollNumber})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={allocateRoom} className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
                  Allocate
                </button>
                <button onClick={() => setShowAllocateModal(false)} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition">
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Vacate Room Modal */}
      {showVacateModal && vacateStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6"
          >
            <h2 className="text-2xl font-bold mb-4">Vacate Room</h2>
            <p className="text-gray-600 mb-4">
              Are you sure you want to vacate room for <strong>{vacateStudent.fullName}</strong>?
            </p>
            <div className="flex gap-3">
              <button onClick={vacateRoom} className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition">
                Yes, Vacate
              </button>
              <button onClick={() => setShowVacateModal(false)} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition">
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default WardenRoomManagement;