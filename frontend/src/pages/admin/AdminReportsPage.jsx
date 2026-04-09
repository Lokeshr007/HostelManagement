import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaDownload, FaFileExcel, FaCalendarAlt, FaBuilding } from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminReportsPage = () => {
  const [loading, setLoading] = useState(false);
  const [reportParams, setReportParams] = useState({
    month: new Date().getMonth() + 1,
    yearValue: new Date().getFullYear(),
    hostelId: '',
    floorId: '',
    year: ''
  });

  const months = [
    { value: 1, name: 'January' }, { value: 2, name: 'February' }, { value: 3, name: 'March' },
    { value: 4, name: 'April' }, { value: 5, name: 'May' }, { value: 6, name: 'June' },
    { value: 7, name: 'July' }, { value: 8, name: 'August' }, { value: 9, name: 'September' },
    { value: 10, name: 'October' }, { value: 11, name: 'November' }, { value: 12, name: 'December' }
  ];

  const years = ['1st', '2nd', '3rd', 'Final'];

  const downloadReport = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.downloadAttendanceReport(reportParams);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `attendance_report_${reportParams.month}_${reportParams.yearValue}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded successfully');
    } catch (error) {
      toast.error('Failed to download report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold text-gray-800">Reports</h1>
        <p className="text-gray-500 mt-1">Generate and download attendance reports</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Report Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-xl shadow-md p-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Attendance Report</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-2">Month</label>
              <select
                value={reportParams.month}
                onChange={(e) => setReportParams({ ...reportParams, month: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {months.map(m => <option key={m.value} value={m.value}>{m.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Year</label>
              <input
                type="number"
                value={reportParams.yearValue}
                onChange={(e) => setReportParams({ ...reportParams, yearValue: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Year of Study</label>
              <select
                value={reportParams.year}
                onChange={(e) => setReportParams({ ...reportParams, year: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Years</option>
                {years.map(y => <option key={y} value={y}>{y} Year</option>)}
              </select>
            </div>

            <button
              onClick={downloadReport}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <FaDownload /> Download Report
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-md p-6 text-white"
        >
          <FaFileExcel size={40} className="mb-4" />
          <h2 className="text-xl font-semibold mb-2">Report Information</h2>
          <p className="text-white/80 mb-4">
            The attendance report includes:
          </p>
          <ul className="space-y-2 text-sm">
            <li>✓ Student name and roll number</li>
            <li>✓ Total working days in the month</li>
            <li>✓ Number of days present</li>
            <li>✓ Number of days absent</li>
            <li>✓ Attendance percentage</li>
            <li>✓ OD days (if any)</li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminReportsPage;