import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaEnvelope, 
  FaLock, 
  FaEye, 
  FaEyeSlash,
  FaArrowLeft,
  FaSpinner,
  FaUserCheck
} from 'react-icons/fa';
import axios from 'axios';

import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(formData.username, formData.password);
    
    if (result.success) {
      // Redirect based on role
      const role = localStorage.getItem('role');
      if (role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (role === 'WARDEN') {
        navigate('/warden/dashboard');
      } else if (role === 'STUDENT') {
        navigate('/student/dashboard');
      }
    } else {
      setError(result.error || 'Login failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-6">
      {/* Background Decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-200 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-200 rounded-full opacity-10 blur-3xl"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden relative z-10"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-8">
          <Link to="/" className="inline-flex items-center text-white/80 hover:text-white mb-6 transition text-sm">
            <FaArrowLeft className="mr-2" /> Back to Home
          </Link>
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
              <FaUserCheck className="text-4xl text-white" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-white text-center">Welcome Back</h2>
          <p className="text-white/80 text-center mt-2">Login to access your dashboard</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="p-8">
          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-start gap-2"
            >
              <span className="text-red-500">⚠️</span>
              <span>{error}</span>
            </motion.div>
          )}

          <div className="mb-5">
            <label className="block text-gray-700 font-semibold mb-2">
              Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaEnvelope className="text-gray-400" />
              </div>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter Roll Number / Staff ID / Admin ID"
                className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                required
                autoComplete="off"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Students: Roll Number or Registration Number | Warden: Staff ID | Admin: Admin ID
            </p>
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaLock className="text-gray-400" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? <FaEyeSlash className="text-gray-400 hover:text-gray-600" /> : <FaEye className="text-gray-400 hover:text-gray-600" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <FaSpinner className="animate-spin" /> Logging in...
              </span>
            ) : (
              'Login'
            )}
          </button>
        </form>

        {/* Info Cards */}
        <div className="px-8 pb-6">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 bg-blue-50 rounded-lg">
              <div className="text-blue-600 font-bold text-xs">Students</div>
              <div className="text-blue-800 text-xs mt-1">Roll No / Reg No</div>
            </div>
            <div className="p-2 bg-green-50 rounded-lg">
              <div className="text-green-600 font-bold text-xs">Wardens</div>
              <div className="text-green-800 text-xs mt-1">Staff ID</div>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg">
              <div className="text-purple-600 font-bold text-xs">Admin</div>
              <div className="text-purple-800 text-xs mt-1">Admin ID</div>
            </div>
          </div>
        </div>

        {/* Register Link */}
        <div className="px-8 pb-8 text-center border-t border-gray-100 pt-6">
          <p className="text-gray-600">
            New user?{' '}
            <Link to="/register" className="text-blue-600 hover:text-blue-700 font-semibold">
              Register as Student
            </Link>
          </p>
          <p className="text-xs text-gray-400 mt-3">
            Note: Only students can self-register. Wardens and Admins are created by the system administrator.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;