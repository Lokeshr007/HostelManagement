import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaCheck, FaTimes, FaSave, FaDownload, FaSearch, FaSyncAlt, FaBriefcase } from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WardenAttendanceManagement = () => {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [isEditable, setIsEditable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reportRange, setReportRange] = useState({
    fromDate: new Date().toISOString().split('T')[0],
    toDate: new Date().toISOString().split('T')[0]
  });
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredStudents, setFilteredStudents] = useState([]);

  useEffect(() => {
    fetchAttendanceForDate();
  }, [selectedDate]);

  useEffect(() => {
    filterStudents();
  }, [searchTerm, students]);

  const fetchAttendanceForDate = async () => {
    setLoading(true);
    try {
      const response = await wardenAPI.getAttendanceByDate(selectedDate);
      const data = response.data || [];
      
      setStudents(data);
      setFilteredStudents(data);
      
      const attendanceMap = {};
      let editable = true;
      
      data.forEach(record => {
        attendanceMap[record.studentId] = record.status;
        if (record.isEditable === false) editable = false;
      });
      
      setAttendance(attendanceMap);
      setIsEditable(editable && new Date(selectedDate) <= new Date());
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
      toast.error('Failed to fetch attendance for this date');
    } finally {
      setLoading(false);
    }
  };

  const filterStudents = () => {
    let filtered = [...students];
    if (searchTerm) {
      filtered = filtered.filter(s => 
        s.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.rollNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredStudents(filtered);
  };

  const handleAttendanceChange = (studentId, status) => {
    if (!isEditable || attendance[studentId] === 'OD') return;
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const markAllPresent = () => {
    if (!isEditable) return;
    const newAttendance = { ...attendance };
    students.forEach(s => {
      if (newAttendance[s.studentId] !== 'OD') {
        newAttendance[s.studentId] = 'P';
      }
    });
    setAttendance(newAttendance);
    toast.success('Eligible students marked as Present');
  };

  const markAllAbsent = () => {
    if (!isEditable) return;
    const newAttendance = { ...attendance };
    students.forEach(s => {
      if (newAttendance[s.studentId] !== 'OD') {
        newAttendance[s.studentId] = 'A';
      }
    });
    setAttendance(newAttendance);
    toast.success('Eligible students marked as Absent');
  };

  const saveAttendance = async () => {
    if (new Date(selectedDate) > new Date()) {
      toast.error('Cannot mark attendance for future dates');
      return;
    }
    
    setSaving(true);
    try {
      const attendanceData = {
        date: selectedDate,
        attendanceList: Object.entries(attendance)
          .filter(([_, status]) => status !== 'OD') // Don't send OD status back
          .map(([studentId, status]) => ({
            studentId: parseInt(studentId),
            present: status === 'P'
          }))
      };
      
      await wardenAPI.markBulkAttendance(attendanceData);
      toast.success(`Attendance for ${selectedDate} saved successfully!`);
      fetchAttendanceForDate();
    } catch (error) {
      console.error('Failed to save attendance:', error);
      toast.error(error.response?.data?.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const downloadReport = async () => {
    try {
      const response = await wardenAPI.downloadAttendanceReport({
        fromDate: reportRange.fromDate,
        toDate: reportRange.toDate
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `attendance_grid_${reportRange.fromDate}_to_${reportRange.toDate}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded');
    } catch (error) {
      toast.error('Failed to download report');
    }
  };

  const getStatusCount = () => {
    let present = 0, absent = 0, od = 0;
    Object.values(attendance).forEach(status => {
      if (status === 'P') present++;
      else if (status === 'A') absent++;
      else if (status === 'OD') od++;
    });
    return { present, absent, od };
  };

  const { present, absent, od } = getStatusCount();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <div className="flex justify-between items-center mb-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-gray-800">Attendance Management</h1>
          {!isEditable && (
             <p className="text-red-500 font-medium mt-1 italic flex items-center gap-2">
               ⚠️ Attendance for this date is READ-ONLY (outside 3-day window or future)
             </p>
          )}
        </motion.div>
        <button onClick={fetchAttendanceForDate} className="p-3 bg-white shadow-sm border rounded-full text-gray-600 hover:bg-gray-50 flex items-center gap-2">
            <FaSyncAlt />
        </button>
      </div>

      {/* Date and Actions */}
      <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-gray-100">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
             <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Selected Date</label>
             <div className="relative">
                <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-green-600" />
                <input
                  type="date"
                  value={selectedDate}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-green-500"
                />
             </div>
          </div>
          
          <div className="flex gap-2 w-full lg:w-auto mt-4 lg:mt-0">
            <button onClick={markAllPresent} disabled={!isEditable} className="flex-1 px-4 py-3 bg-green-100 text-green-700 font-bold rounded-xl hover:bg-green-200 transition disabled:opacity-50">
              ALL PRESENT
            </button>
            <button onClick={markAllAbsent} disabled={!isEditable} className="flex-1 px-4 py-3 bg-red-100 text-red-700 font-bold rounded-xl hover:bg-red-200 transition disabled:opacity-50">
              ALL ABSENT
            </button>
            <button onClick={saveAttendance} disabled={saving || !isEditable} className="flex-1 px-6 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 shadow-lg shadow-green-200 transition disabled:opacity-50 flex items-center justify-center gap-2">
              <FaSave /> {saving ? 'SAVING...' : 'SAVE CHANGES'}
            </button>
          </div>
        </div>
      </div>

      {/* Report & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
         <div className="lg:col-span-2 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl p-6 text-white shadow-xl flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-bold mb-2">Export Attendance Report</h2>
              <p className="text-blue-100 text-sm mb-4">Generate daily grid report for your floor students.</p>
            </div>
            <div className="flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[120px]">
                <label className="text-xs font-bold text-blue-200 uppercase">From</label>
                <input type="date" value={reportRange.fromDate} onChange={(e) => setReportRange({...reportRange, fromDate: e.target.value})} className="w-full bg-white/10 border-none rounded-lg text-white" />
              </div>
              <div className="flex-1 min-w-[120px]">
                <label className="text-xs font-bold text-blue-200 uppercase">To</label>
                <input type="date" value={reportRange.toDate} onChange={(e) => setReportRange({...reportRange, toDate: e.target.value})} className="w-full bg-white/10 border-none rounded-lg text-white" />
              </div>
              <button onClick={downloadReport} className="bg-white text-blue-700 px-6 py-2 rounded-lg font-bold hover:bg-blue-50 transition flex items-center gap-2">
                <FaDownload /> EXPORT
              </button>
            </div>
         </div>

         <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4">Stat Summary</h3>
            <div className="space-y-4">
               <div className="flex justify-between items-center bg-green-50 p-3 rounded-xl">
                  <span className="text-green-700 font-medium">Present</span>
                  <span className="text-2xl font-bold text-green-700">{present}</span>
               </div>
               <div className="flex justify-between items-center bg-red-50 p-3 rounded-xl">
                  <span className="text-red-700 font-medium">Absent</span>
                  <span className="text-2xl font-bold text-red-700">{absent}</span>
               </div>
               <div className="flex justify-between items-center bg-purple-50 p-3 rounded-xl">
                  <span className="text-purple-700 font-medium">On Duty (OD)</span>
                  <span className="text-2xl font-bold text-purple-700">{od}</span>
               </div>
            </div>
         </div>
      </div>

      {/* Search and Table */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        <div className="p-4 border-b">
           <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, roll no..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-green-500"
              />
           </div>
        </div>
        
        <div className="overflow-x-auto">
           <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Student Details</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Mark Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredStudents.map((student) => (
                  <tr key={student.studentId} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4">
                       <div className="font-bold text-gray-800">{student.studentName}</div>
                       <div className="text-xs text-gray-500 font-medium">{student.rollNumber}</div>
                    </td>
                    <td className="px-6 py-4">
                      {attendance[student.studentId] === 'OD' ? (
                        <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-bold border border-purple-200">
                          <FaBriefcase size={10} /> ON DUTY
                        </span>
                      ) : attendance[student.studentId] === 'P' ? (
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-200">PRESENT</span>
                      ) : (
                        <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold border border-red-200">ABSENT</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex justify-center gap-3">
                          <button 
                            onClick={() => handleAttendanceChange(student.studentId, 'P')}
                            disabled={!isEditable || attendance[student.studentId] === 'OD'}
                            className={`w-12 h-12 flex items-center justify-center rounded-2xl transition shadow-sm
                              ${attendance[student.studentId] === 'P' ? 'bg-green-500 text-white shadow-green-200 scale-110' : 'bg-gray-100 text-gray-400 hover:bg-green-100 hover:text-green-600'}
                              disabled:opacity-30 disabled:cursor-not-allowed`}
                          >
                            <FaCheck />
                          </button>
                          <button 
                            onClick={() => handleAttendanceChange(student.studentId, 'A')}
                            disabled={!isEditable || attendance[student.studentId] === 'OD'}
                            className={`w-12 h-12 flex items-center justify-center rounded-2xl transition shadow-sm
                              ${attendance[student.studentId] === 'A' ? 'bg-red-500 text-white shadow-red-200 scale-110' : 'bg-gray-100 text-gray-400 hover:bg-red-100 hover:text-red-600'}
                              disabled:opacity-30 disabled:cursor-not-allowed`}
                          >
                            <FaTimes />
                          </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
           </table>
        </div>
      </div>
    </div>
  );
};

export default WardenAttendanceManagement;