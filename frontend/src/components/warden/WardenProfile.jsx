import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaUserGraduate, 
  FaPhoneAlt, 
  FaBuilding, 
  FaKey, 
  FaUserShield, 
  FaCheckCircle, 
  FaArrowRight 
} from 'react-icons/fa';
import { wardenAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WardenProfile = ({ profile, onUpdate }) => {
    const [formData, setFormData] = useState({
        fullName: profile?.fullName || '',
        phone: profile?.phone || '',
    });
    const [pwdData, setPwdData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [editMode, setEditMode] = useState(false);
    const [updating, setUpdating] = useState(false);

    if (!profile) return null;

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setUpdating(true);
        try {
            await wardenAPI.updateProfile(formData);
            toast.success('Profile updated successfully');
            setEditMode(false);
            onUpdate();
        } catch (error) {
            toast.error('Failed to update profile');
        } finally {
            setUpdating(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (pwdData.newPassword !== pwdData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }
        setUpdating(true);
        try {
            await wardenAPI.changePassword({
                currentPassword: pwdData.currentPassword,
                newPassword: pwdData.newPassword,
            });
            toast.success('Password changed successfully');
            setPwdData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            toast.error(error.response?.data || 'Incorrect current password');
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-12">
            <header className="flex flex-col md:flex-row justify-between items-center gap-10 bg-slate-900 p-12 rounded-[56px] shadow-2xl relative overflow-hidden text-white group">
                 <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600 rounded-full -mr-48 -mt-48 blur-[100px] opacity-20 pointer-events-none transition-transform duration-1000 group-hover:scale-150"></div>
                 <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                     <div className="h-32 w-32 rounded-[48px] bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-5xl font-black italic shadow-2xl shadow-indigo-600/30">
                        {profile.fullName?.[0]}
                     </div>
                     <div className="text-center md:text-left space-y-2">
                        <h3 className="text-4xl font-black tracking-tight">{profile.fullName}</h3>
                        <div className="flex flex-wrap justify-center md:justify-start gap-4">
                            <span className="px-4 py-1.5 bg-white/10 rounded-full border border-white/10 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                <FaUserShield className="text-emerald-400" /> Warden Account
                            </span>
                            <span className="px-4 py-1.5 bg-indigo-600/20 rounded-full border border-indigo-400/20 text-[10px] font-black uppercase tracking-widest text-indigo-200">
                                Staff ID: {profile.staffId}
                            </span>
                        </div>
                     </div>
                 </div>
                 <button 
                    onClick={() => setEditMode(!editMode)}
                    className="px-10 py-4 bg-white text-slate-900 rounded-3xl font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all relative z-10"
                 >
                    {editMode ? 'Cancel Edit' : 'Edit Profile'}
                 </button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Personal Information */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-[48px] shadow-sm border border-slate-100 p-12 space-y-10"
                >
                    <h4 className="text-xl font-black text-slate-800 flex items-center gap-3">
                         <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                         Personal Information
                    </h4>

                    <form onSubmit={handleUpdateProfile} className="space-y-8">
                        <div className="grid grid-cols-1 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                                <div className="relative">
                                    <FaUserGraduate className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" />
                                    <input 
                                        type="text" 
                                        disabled={!editMode}
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                                        className="w-full bg-slate-50 border-slate-100 rounded-3xl py-4 pl-14 pr-8 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all disabled:opacity-60"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Phone</label>
                                <div className="relative">
                                    <FaPhoneAlt className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" />
                                    <input 
                                        type="text" 
                                        disabled={!editMode}
                                        value={formData.phone}
                                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                        className="w-full bg-slate-50 border-slate-100 rounded-3xl py-4 pl-14 pr-8 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all disabled:opacity-60"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="p-8 bg-indigo-50/50 rounded-[32px] border border-indigo-100/50 space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 rounded-2xl bg-white border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm">
                                    <FaBuilding />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest leading-none mb-1">Assigned Unit</p>
                                    <p className="text-sm font-black text-indigo-900 leading-none">{profile.assignedHostel || 'Not Assigned'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 rounded-2xl bg-white border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm">
                                    <FaUserShield />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest leading-none mb-1">Responsibility</p>
                                    <p className="text-sm font-black text-indigo-900 leading-none">Floor {profile.assignedFloor} Management</p>
                                </div>
                            </div>
                        </div>

                        {editMode && (
                            <button 
                                type="submit" 
                                disabled={updating}
                                className="w-full py-5 bg-indigo-600 text-white rounded-[32px] font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                            >
                                <FaCheckCircle /> Update Profile
                            </button>
                        )}
                    </form>
                </motion.div>

                {/* Account Security */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-[48px] shadow-sm border border-slate-100 p-12 space-y-10"
                >
                    <h4 className="text-xl font-black text-slate-800 flex items-center gap-3">
                         <div className="w-1.5 h-6 bg-rose-600 rounded-full"></div>
                         Security Settings
                    </h4>

                    <form onSubmit={handleChangePassword} className="space-y-8">
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Current Password</label>
                                <div className="relative">
                                    <FaKey className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" />
                                    <input 
                                        type="password" 
                                        value={pwdData.currentPassword}
                                        onChange={(e) => setPwdData({...pwdData, currentPassword: e.target.value})}
                                        placeholder="••••••••"
                                        className="w-full bg-slate-50 border-slate-100 rounded-3xl py-4 pl-14 pr-8 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-rose-600/5 focus:border-rose-600 transition-all"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Password</label>
                                    <input 
                                        type="password" 
                                        value={pwdData.newPassword}
                                        onChange={(e) => setPwdData({...pwdData, newPassword: e.target.value})}
                                        className="w-full bg-slate-50 border-slate-100 rounded-3xl py-4 px-6 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm New</label>
                                    <input 
                                        type="password" 
                                        value={pwdData.confirmPassword}
                                        onChange={(e) => setPwdData({...pwdData, confirmPassword: e.target.value})}
                                        className="w-full bg-slate-50 border-slate-100 rounded-3xl py-4 px-6 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-8">
                             <button 
                                type="submit" 
                                disabled={updating}
                                className="w-full py-5 bg-slate-900 text-white rounded-[32px] font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-rose-600 hover:shadow-rose-100 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                            >
                                <FaKey /> {updating ? 'Processing...' : 'Change Password'} <FaArrowRight size={10} />
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </div>
    );
};

export default WardenProfile;
