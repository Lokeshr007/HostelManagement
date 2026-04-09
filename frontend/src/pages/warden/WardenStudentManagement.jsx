import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaSearch, FaEye, FaBed, FaEnvelope, FaPhone, FaUserGraduate, FaSyncAlt } from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WardenStudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [allocatingRoom, setAllocatingRoom] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [searchTerm, students]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      // Fetch students under this warden's supervision
      const response = await wardenAPI.getMyStudents();
      const studentsData = response.data || [];
      
      setStudents(studentsData);
      setFilteredStudents(studentsData);
    } catch (error) {
      console.error('Failed to fetch students:', error);
      toast.error('Failed to fetch students');
      setStudents([]);
      setFilteredStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const filterStudents = () => {
    let filtered = [...students];
    if (searchTerm) {
      filtered = filtered.filter(s => 
        s.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.rollNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.roomNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredStudents(filtered);
  };

  const allocateRoom = async (studentId, roomNumber) => {
    if (!roomNumber || roomNumber.trim() === '') {
      toast.error('Please enter a valid room number');
      return;
    }
    
    setAllocatingRoom(true);
    try {
      await wardenAPI.allocateRoom({ studentId, roomNumber: roomNumber.toUpperCase() });
      toast.success(`Room ${roomNumber.toUpperCase()} allocated successfully`);
      fetchStudents(); // Refresh the list
    } catch (error) {
      console.error('Failed to allocate room:', error);
      toast.error(error.response?.data?.message || 'Failed to allocate room');
    } finally {
      setAllocatingRoom(false);
    }
  };

  const vacateRoom = async (studentId) => {
    if (!window.confirm('Are you sure you want to vacate this student\'s room?')) return;
    
    try {
      await wardenAPI.vacateRoom(studentId);
      toast.success('Room vacated successfully');
      fetchStudents();
    } catch (error) {
      console.error('Failed to vacate room:', error);
      toast.error('Failed to vacate room');
    }
  };

  const refreshData = () => {
    fetchStudents();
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
      <div className="flex justify-between items-center mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Student Management</h1>
          <p className="text-gray-500 mt-1">View and manage students under your supervision</p>
        </motion.div>
        <button
          onClick={refreshData}
          className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
        >
          <FaSyncAlt /> Refresh
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-md p-4 mb-6">
        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, roll number, or room number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
          <p className="text-2xl font-bold text-blue-600">{students.length}</p>
          <p className="text-sm text-gray-600">Total Students</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <p className="text-2xl font-bold text-green-600">{students.filter(s => s.roomNumber).length}</p>
          <p className="text-sm text-gray-600">Room Allocated</p>
        </div>
        <div className="bg-orange-50 rounded-xl p-4 border border-orange-200">
          <p className="text-2xl font-bold text-orange-600">{students.filter(s => !s.roomNumber).length}</p>
          <p className="text-sm text-gray-600">Pending Allocation</p>
        </div>
      </div>

      {/* Students Grid */}
      {filteredStudents.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <FaUserGraduate size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500">No students found</p>
          <p className="text-sm text-gray-400 mt-1">Try adjusting your search or refresh the page</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((student, index) => (
            <motion.div
              key={student.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition cursor-pointer"
              onClick={() => {
                setSelectedStudent(student);
                setShowModal(true);
              }}
            >
              <div className="bg-gradient-to-r from-green-600 to-teal-600 p-4 text-white">
                <div className="flex justify-between items-start">
                  <div>
                    <FaUserGraduate size={28} />
                    <h3 className="text-xl font-bold mt-2">{student.fullName || 'N/A'}</h3>
                    <p className="text-white/80 text-sm">{student.rollNumber || 'N/A'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">Room {student.roomNumber || 'Not Allocated'}</p>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <div className="space-y-2">
                  <p className="text-gray-600 text-sm flex items-center gap-2">
                    <FaUserGraduate className="text-gray-400" /> {student.department || 'N/A'} - {student.year || 'N/A'} Year
                  </p>
                  <p className="text-gray-600 text-sm flex items-center gap-2">
                    <FaPhone className="text-gray-400" /> {student.phone || 'N/A'}
                  </p>
                  <p className="text-gray-600 text-sm flex items-center gap-2">
                    <FaEnvelope className="text-gray-400" /> {student.email || 'N/A'}
                  </p>
                </div>
                <div className="mt-3 flex gap-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      const newRoom = prompt('Enter new room number:', student.roomNumber || '');
                      if (newRoom) allocateRoom(student.id, newRoom);
                    }}
                    disabled={allocatingRoom}
                    className="flex-1 text-sm bg-blue-500 text-white py-1 rounded hover:bg-blue-600 transition disabled:opacity-50"
                  >
                    <FaBed className="inline mr-1" size={12} /> Change Room
                  </button>
                  {student.roomNumber && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        vacateRoom(student.id);
                      }}
                      className="text-sm bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
                    >
                      Vacate
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Student Details Modal */}
      {showModal && selectedStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Student Details</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="space-y-3">
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Full Name</p>
                <p className="font-medium">{selectedStudent.fullName || 'N/A'}</p>
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Roll Number</p>
                <p className="font-medium">{selectedStudent.rollNumber || 'N/A'}</p>
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Registration Number</p>
                <p className="font-medium">{selectedStudent.registrationNumber || 'N/A'}</p>
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Department & Year</p>
                <p className="font-medium">{selectedStudent.department || 'N/A'} - {selectedStudent.year || 'N/A'} Year</p>
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Room Number</p>
                <p className="font-medium">{selectedStudent.roomNumber || 'Not Allocated'}</p>
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">{selectedStudent.phone || 'N/A'}</p>
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Parent/Guardian Phone</p>
                <p className="font-medium">{selectedStudent.parentPhone || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{selectedStudent.email || 'N/A'}</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default WardenStudentManagement;