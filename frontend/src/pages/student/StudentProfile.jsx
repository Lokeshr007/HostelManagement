import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaPhone, FaGraduationCap, FaBed, FaIdCard, FaEdit, FaSave, FaTimes } from 'react-icons/fa';
import { studentAPI } from '../../services/api';
import toast from 'react-hot-toast';

const StudentProfile = () => {
  const [profile, setProfile] = useState({
    fullName: '',
    rollNumber: '',
    registrationNumber: '',
    department: '',
    year: '',
    phone: '',
    email: '',
    roomNumber: '',
    hostelName: '',
    gender: ''
  });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await studentAPI.getProfile();
      const data = response.data || {};
      setProfile(data);
      setFormData(data);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      await studentAPI.updateProfile(formData);
      setProfile(formData);
      setEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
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
        className="mb-6 flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
          <p className="text-gray-500 mt-1">View and manage your personal information</p>
        </div>
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <FaEdit /> Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={handleUpdate} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
              <FaSave /> Save
            </button>
            <button onClick={() => {
              setEditing(false);
              setFormData(profile);
            }} className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition">
              <FaTimes /> Cancel
            </button>
          </div>
        )}
      </motion.div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
              <FaUser size={40} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{editing ? 'Edit Profile' : profile.fullName}</h2>
              <p className="text-white/80">{profile.rollNumber}</p>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Full Name</p>
                {editing ? (
                  <input
                    type="text"
                    value={formData.fullName || ''}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <p className="font-medium">{profile.fullName}</p>
                )}
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Roll Number</p>
                <p className="font-medium">{profile.rollNumber}</p>
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Registration Number</p>
                <p className="font-medium">{profile.registrationNumber}</p>
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Department</p>
                {editing ? (
                  <input
                    type="text"
                    value={formData.department || ''}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <p className="font-medium">{profile.department}</p>
                )}
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Email Address</p>
                {editing ? (
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <p className="font-medium">{profile.email || 'Not Provided'}</p>
                )}
              </div>
            </div>
            <div className="space-y-4">
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Year</p>
                {editing ? (
                  <select
                    value={formData.year || ''}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="1st">1st Year</option>
                    <option value="2nd">2nd Year</option>
                    <option value="3rd">3rd Year</option>
                    <option value="Final">Final Year</option>
                  </select>
                ) : (
                  <p className="font-medium">{profile.year} Year</p>
                )}
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Phone Number</p>
                {editing ? (
                  <input
                    type="tel"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <p className="font-medium">{profile.phone}</p>
                )}
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Hostel & Room</p>
                <p className="font-medium">{profile.hostelName || 'Not Allocated'} - {profile.roomNumber || 'Not Allocated'}</p>
              </div>
              <div className="border-b pb-2">
                <p className="text-sm text-gray-500">Gender</p>
                <p className="font-medium">{profile.gender === 'BOYS' ? 'Male' : 'Female'}</p>
              </div>
              {editing && (
                <div className="border-b pb-2">
                  <p className="text-sm text-gray-500">New Password (leave blank to keep current)</p>
                  <input
                    type="password"
                    value={formData.password || ''}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter new password"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;