import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaDoorClosed, 
  FaUserPlus, 
  FaSignOutAlt, 
  FaArrowRight, 
  FaCheckCircle, 
  FaBed, 
  FaLayerGroup, 
  FaKey,
  FaSearch,
  FaExchangeAlt
} from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WardenRoomsList = () => {
    const [rooms, setRooms] = useState([]);
    const [students, setStudents] = useState([]);
    const [allStudentsInFloor, setAllStudentsInFloor] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [selectedStudent, setSelectedStudent] = useState('');
    const [transferData, setTransferData] = useState({ studentId: '', newRoomNumber: '', reason: '' });
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [roomsRes, studentsRes] = await Promise.all([
                wardenAPI.getAvailableRoomsOnFloor(),
                wardenAPI.getStudentsByFloor()
            ]);
            setRooms(roomsRes.data);
            setAllStudentsInFloor(studentsRes.data);
            setStudents(studentsRes.data.filter(s => !s.roomNumber));
        } catch (error) {
            toast.error('Failed to load room availability');
        } finally {
            setLoading(false);
        }
    };

    const handleAllocate = async (e) => {
        e.preventDefault();
        if (!selectedStudent || !selectedRoom) return;

        setProcessing(true);
        try {
            await wardenAPI.allocateRoom(selectedStudent, selectedRoom.roomNumber);
            toast.success('Room allocated successfully');
            setShowModal(false);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Allocation failed');
        } finally {
            setProcessing(false);
        }
    };

    const handleTransfer = async (e) => {
        e.preventDefault();
        setProcessing(true);
        try {
            await wardenAPI.transferRoom(transferData);
            toast.success('Transfer successful');
            setShowTransferModal(false);
            fetchData();
        } catch (error) {
            toast.error('Transfer failed');
        } finally {
            setProcessing(false);
        }
    };

    const handleVacate = async (studentId) => {
        if (!window.confirm('Are you sure you want to vacate this student from their room?')) return;
        
        try {
            await wardenAPI.vacateRoom(studentId);
            toast.success('Room vacated successfully');
            fetchData();
        } catch (error) {
            toast.error('Failed to vacate room');
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64 text-indigo-600">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-current"></div>
        </div>
    );

    return (
        <div className="space-y-10">
            <header className="flex justify-between items-end gap-6 bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
                <div className="space-y-4">
                    <div className="bg-indigo-600 px-4 py-1 rounded-full text-[10px] font-black text-white uppercase tracking-widest inline-block shadow-lg shadow-indigo-200">
                        Room Inventory
                    </div>
                    <h3 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">Floor Allocation Board</h3>
                    <p className="text-slate-500 font-bold text-sm tracking-wide">Manage your floor's capacity and student mapping here.</p>
                </div>
                
                <div className="flex gap-4">
                    <div className="bg-emerald-50 px-6 py-3 rounded-3xl border border-emerald-100 text-center shadow-lg shadow-emerald-50">
                        <p className="text-2xl font-black text-emerald-600">{rooms.filter(r => r.status === 'AVAILABLE').length}</p>
                        <p className="text-[10px] font-black text-emerald-700/50 uppercase tracking-widest leading-none">Free Rooms</p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {rooms.map((room, idx) => (
                    <motion.div 
                        key={room.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.05 }}
                        className="bg-white rounded-[48px] overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-slate-200 transition-all border border-slate-100 group relative p-1"
                    >
                        <div className="p-10 pb-6">
                            <div className="flex justify-between items-start mb-8">
                                <div className="h-16 w-16 rounded-3xl bg-slate-900 flex items-center justify-center text-white text-xl font-black italic shadow-xl shadow-slate-200 group-hover:bg-indigo-600 group-hover:shadow-indigo-100 transition-all">
                                    {room.roomNumber}
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 leading-none">Status</p>
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-widest flex items-center gap-1.5 italic ${
                                        room.status === 'AVAILABLE' 
                                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                                        : 'bg-rose-50 text-rose-600 border-rose-100'
                                    }`}>
                                        <FaCheckCircle /> {room.status}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <p className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                                            <FaLayerGroup className="text-indigo-600" /> Current Occupancy
                                        </p>
                                        <span className="text-xs font-black text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">
                                            {room.occupancy} / {room.capacity}
                                        </span>
                                    </div>
                                    <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-50 flex p-0.5 shadow-inner">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(room.occupancy/room.capacity)*100}%` }}
                                            className={`h-full rounded-full shadow-sm transition-all duration-1000 ${
                                                room.occupancy === room.capacity ? 'bg-rose-500' : 'bg-gradient-to-r from-indigo-500 to-indigo-600'
                                            }`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-8 pt-0 flex gap-3">
                            {room.status === 'AVAILABLE' ? (
                                <button 
                                    onClick={() => { setSelectedRoom(room); setShowModal(true); }}
                                    className="flex-2 flex-[2] py-5 bg-white text-slate-800 border-2 border-slate-100 hover:bg-slate-900 hover:text-white hover:border-slate-900 rounded-[32px] font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 active:scale-95 shadow-sm"
                                >
                                    Assign <FaUserPlus size={16} />
                                </button>
                            ) : (
                                <div className="flex-2 flex-[2] p-4 bg-slate-50 rounded-3xl border border-dashed border-slate-200 text-center">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Full</p>
                                </div>
                            )}
                            <button 
                                onClick={() => { setSelectedRoom(room); setShowTransferModal(true); setTransferData({...transferData, newRoomNumber: room.roomNumber}); }}
                                className="flex-1 py-5 bg-indigo-50 text-indigo-600 rounded-[32px] font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center hover:bg-indigo-600 hover:text-white"
                                title="Transfer Student to this Room"
                            >
                                <FaExchangeAlt />
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Allocate Modal (Existing) */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
                        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white rounded-[48px] shadow-2xl z-10 w-full max-w-md overflow-hidden relative p-10 border border-slate-100">
                             <h3 className="text-2xl font-black text-slate-800 mb-6">Allocate Room {selectedRoom?.roomNumber}</h3>
                             <form onSubmit={handleAllocate} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Unallocated Student</label>
                                    <select 
                                        value={selectedStudent} 
                                        onChange={(e) => setSelectedStudent(e.target.value)}
                                        className="w-full bg-slate-50 border-slate-100 rounded-3xl py-4 px-6 text-sm font-bold"
                                        required
                                    >
                                        <option value="">Select student...</option>
                                        {students.map(s => <option key={s.id} value={s.id}>{s.fullName}</option>)}
                                    </select>
                                </div>
                                <button type="submit" disabled={processing} className="w-full py-4 bg-indigo-600 text-white rounded-[32px] font-black text-xs uppercase tracking-widest shadow-xl">Confirm</button>
                             </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Transfer Modal */}
            <AnimatePresence>
                {showTransferModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowTransferModal(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
                        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white rounded-[48px] shadow-2xl z-10 w-full max-w-md overflow-hidden relative p-10 border border-slate-100">
                             <h3 className="text-2xl font-black text-slate-800 mb-6">Transfer to Room {selectedRoom?.roomNumber}</h3>
                             <form onSubmit={handleTransfer} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Student to Move</label>
                                    <select 
                                        value={transferData.studentId} 
                                        onChange={(e) => setTransferData({...transferData, studentId: e.target.value})}
                                        className="w-full bg-slate-50 border-slate-100 rounded-3xl py-4 px-6 text-sm font-bold"
                                        required
                                    >
                                        <option value="">Choose student...</option>
                                        {allStudentsInFloor.filter(s => s.roomNumber && s.roomNumber !== selectedRoom.roomNumber).map(s => (
                                            <option key={s.id} value={s.id}>{s.fullName} ({s.roomNumber})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Reason for Transfer</label>
                                    <textarea 
                                        value={transferData.reason} 
                                        onChange={(e) => setTransferData({...transferData, reason: e.target.value})}
                                        className="w-full bg-slate-50 border-slate-100 rounded-3xl py-4 px-6 text-sm font-bold h-24"
                                        placeholder="Medical/Maintenance/Other..."
                                        required
                                    />
                                </div>
                                <button type="submit" disabled={processing} className="w-full py-4 bg-slate-900 text-white rounded-[32px] font-black text-xs uppercase tracking-widest shadow-xl">Process Transfer</button>
                             </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default WardenRoomsList;
