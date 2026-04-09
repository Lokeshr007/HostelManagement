import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaEdit, FaSave, FaTable, FaCalendarAlt } from 'react-icons/fa';
import { adminAPI } from '../../../services/api';
import toast from 'react-hot-toast';

const FeeRateManagement = () => {
    const [rates, setRates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingRate, setEditingRate] = useState(null);
    const [editValue, setEditValue] = useState('');

    const months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const currentYear = new Date().getFullYear();

    useEffect(() => {
        fetchRates();
    }, []);

    const fetchRates = async () => {
        try {
            setLoading(true);
            const ratePromises = months.map((_, index) => 
                adminAPI.getMonthlyRate(index + 1, currentYear).catch(() => null)
            );
            const results = await Promise.all(ratePromises);
            setRates(results.map(r => r ? r.data : null));
        } catch (error) {
            toast.error('Failed to load rates');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (monthIndex) => {
        try {
            const amount = parseFloat(editValue);
            if (isNaN(amount) || amount < 0) {
                toast.error('Invalid amount');
                return;
            }
            await adminAPI.updateMonthlyRate(monthIndex + 1, currentYear, amount);
            toast.success('Rate updated');
            setEditingRate(null);
            fetchRates();
        } catch (error) {
            toast.error('Failed to update rate');
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-orange-100 text-orange-600">
                        <FaCalendarAlt size={20} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">Mess Fee Rates ({currentYear})</h2>
                        <p className="text-sm text-gray-500">Update monthly mess fee based on expenses</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-[#f8fafc] text-[#64748b] text-[0.8rem] border-b border-[#e2e8f0]">
                            <tr>
                                <th className="px-6 py-4 text-left font-semibold uppercase tracking-wider w-1/3">Month</th>
                                <th className="px-6 py-4 text-left font-semibold uppercase tracking-wider w-1/3">Monthly Rate (₹)</th>
                                <th className="px-6 py-4 text-center font-semibold uppercase tracking-wider w-1/3">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e2e8f0]">
                            {months.map((month, index) => {
                                const rate = rates[index];
                                const isEditing = editingRate === index;

                                return (
                                    <tr key={month} className="hover:bg-[#f1f5f9] transition-colors h-16">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-[#1e293b]">
                                            {month}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {isEditing ? (
                                                <input 
                                                    type="number" 
                                                    value={editValue}
                                                    onChange={(e) => setEditValue(e.target.value)}
                                                    className="w-32 px-3 py-1 border border-blue-400 rounded-lg focus:ring-2 focus:ring-blue-200 outline-none"
                                                    autoFocus
                                                />
                                            ) : (
                                                <span className={`text-sm font-bold ${rate ? 'text-[#0f172a]' : 'text-gray-400'}`}>
                                                    {rate ? `₹${rate.amount.toLocaleString()}` : 'Not Set'}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            {isEditing ? (
                                                <div className="flex justify-center gap-4">
                                                    <button onClick={() => handleUpdate(index)} className="text-emerald-600 hover:text-emerald-800 flex items-center gap-1 font-bold text-sm">
                                                        <FaSave /> Save
                                                    </button>
                                                    <button onClick={() => setEditingRate(null)} className="text-rose-600 hover:text-rose-800 font-bold text-sm">
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <button 
                                                    onClick={() => {
                                                        setEditingRate(index);
                                                        setEditValue(rate ? rate.amount : '');
                                                    }}
                                                    className="text-blue-600 hover:text-blue-800 flex items-center gap-1 mx-auto font-bold text-sm"
                                                >
                                                    <FaEdit /> Edit Rate
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default FeeRateManagement;
