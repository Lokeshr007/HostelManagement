// src/pages/RegisterPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaUser, 
  FaLock, 
  FaEye, 
  FaEyeSlash,
  FaArrowLeft,
  FaSpinner,
  FaGraduationCap,
  FaPhone,
  FaIdCard,
  FaVenusMars,
  FaExclamationCircle,
  FaUniversity
} from 'react-icons/fa';
import { publicAPI } from '../services/api';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  
  const [formData, setFormData] = useState({
    rollNumber: '',
    registrationNumber: '',
    fullName: '',
    department: '',
    year: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gender: 'BOYS'
  });

  const departmentMapping = {
    'CS': 'CSE',
    'EC': 'ECE',
    'EE': 'EEE',
    'ME': 'MECH',
    'CV': 'CIVIL',
    'EI': 'EIE',
    'BM': 'BME',
    'IT': 'IT'
  };

  const calculateYear = (joiningYearShort) => {
    const joiningYear = 2000 + parseInt(joiningYearShort);
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth(); 
    
    let academicBatchYear = currentYear;
    if (currentMonth < 5) {
      academicBatchYear = currentYear - 1;
    }
    
    const yearDiff = academicBatchYear - joiningYear;
    
    if (yearDiff === 0) return '1st';
    if (yearDiff === 1) return '2nd';
    if (yearDiff === 2) return '3rd';
    if (yearDiff === 3) return 'Final';
    return '';
  };

  const handleRollNumberChange = (e) => {
    const val = e.target.value.toUpperCase();
    setFormData(prev => ({ ...prev, rollNumber: val }));
    
    const pattern = /^ES(\d{2})([A-Z]{2})\d+$/i;
    const match = val.match(pattern);
    
    if (match) {
      const year = calculateYear(match[1]);
      const dept = departmentMapping[match[2]];
      
      if (year || dept) {
        setFormData(prev => ({
          ...prev,
          ...(year && { year }),
          ...(dept && { department: dept })
        }));
      }
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    
    if (formData.password !== formData.confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match' });
      return;
    }

    setLoading(true);
    try {
      await publicAPI.registerStudent(formData);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Registration failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const departments = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'EIE', 'BME', 'IT'];
  const years = ['1st', '2nd', '3rd', 'Final'];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-xl w-full mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white shadow-xl rounded-3xl overflow-hidden border border-gray-100"
        >
          <div className="bg-gradient-to-r from-blue-700 to-indigo-800 p-8 text-white">
            <Link to="/" className="inline-flex items-center text-blue-100 hover:text-white transition mb-6 font-medium">
              <FaArrowLeft className="mr-2" /> Back to Home
            </Link>
            <h2 className="text-3xl font-bold">Student Registration</h2>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {errors.submit && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2 text-sm">
                <FaExclamationCircle /> {errors.submit}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Roll Number */}
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Roll Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
                    <FaIdCard />
                  </span>
                  <input
                    type="text"
                    name="rollNumber"
                    value={formData.rollNumber}
                    onChange={handleRollNumberChange}
                    className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-gray-50/50"
                    placeholder="e.g. ES22CS64"
                    required
                  />
                </div>
              </div>

              {/* Registration Number */}
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Registration Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
                    <FaIdCard />
                  </span>
                  <input
                    type="text"
                    name="registrationNumber"
                    value={formData.registrationNumber}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-gray-50/50"
                    placeholder="e.g. 7304221001"
                    required
                  />
                </div>
              </div>

              {/* Full Name */}
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
                    <FaUser />
                  </span>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition bg-gray-50/50"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Department</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
                    <FaGraduationCap />
                  </span>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition bg-gray-50/50 appearance-none"
                    required
                  >
                    <option value="">Select Dept</option>
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              {/* Year */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Current Year</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
                    <FaUniversity />
                  </span>
                  <select
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition bg-gray-50/50 appearance-none"
                    required
                  >
                    <option value="">Select Year</option>
                    {years.map(y => <option key={y} value={y}>{y} Year</option>)}
                  </select>
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
                    <FaPhone />
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition bg-gray-50/50"
                    placeholder="9876543210"
                    pattern="[0-9]{10}"
                    required
                  />
                </div>
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Gender</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
                    <FaVenusMars />
                  </span>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition bg-gray-50/50 appearance-none"
                    required
                  >
                    <option value="BOYS">Male</option>
                    <option value="GIRLS">Female</option>
                  </select>
                </div>
              </div>

              {/* Password */}
              <div className="md:col-span-1">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
                    <FaLock />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-10 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition bg-gray-50/50"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="md:col-span-1">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
                    <FaLock />
                  </span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`block w-full pl-11 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 transition bg-gray-50/50 ${
                      errors.confirmPassword ? 'border-red-500' : 'border-gray-200'
                    }`}
                    placeholder="••••••••"
                    required
                  />
                </div>
                {errors.confirmPassword && (
                    <span className="text-red-500 text-xs mt-1 block px-2">{errors.confirmPassword}</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className="w-full bg-gradient-to-r from-blue-700 to-indigo-800 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all transform active:scale-[0.98] disabled:opacity-70 flex justify-center items-center gap-2 mt-8"
            >
              {loading && <FaSpinner className="animate-spin" />}
              {loading ? 'Creating Account...' : success ? 'Successfully Registered!' : 'Register Now'}
            </button>

            <div className="text-center pt-4 border-t border-gray-100">
              <span className="text-gray-500 text-sm">Already have an account? </span>
              <Link to="/login" className="text-blue-700 font-bold text-sm hover:underline">
                Login here
              </Link>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;