import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { FaMoneyBillWave, FaClock, FaCheckCircle, FaChartLine } from 'react-icons/fa';
import { adminAPI } from '../../../services/api';
import toast from 'react-hot-toast';

const FeeDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await adminAPI.getFeeStatistics();
            setStats(res.data);
        } catch (error) {
            toast.error('Failed to load statistics');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!stats) return <div>No data available</div>;

    const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

    const trendData = Object.entries(stats.monthlyTrend).map(([name, value]) => ({ name, value }));
    const distData = Object.entries(stats.feeTypeDistribution).map(([name, value]) => ({ name, value }));

    const StatCard = ({ title, value, icon: Icon, color, subText }) => (
        <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4"
        >
            <div className={`p-4 rounded-xl ${color} bg-opacity-10 text-${color.split('-')[1]}-600`}>
                <Icon size={24} />
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">₹{value.toLocaleString()}</h3>
                {subText && <p className="text-xs text-gray-400 mt-1">{subText}</p>}
            </div>
        </motion.div>
    );

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Total Collected" 
                    value={stats.totalCollected} 
                    icon={FaMoneyBillWave} 
                    color="bg-blue-500 text-blue-600"
                    subText="Overall collection since start"
                />
                <StatCard 
                    title="Total Pending" 
                    value={stats.totalPending} 
                    icon={FaClock} 
                    color="bg-amber-500 text-amber-600"
                    subText="Fees yet to be received"
                />
                <StatCard 
                    title="Month Collection" 
                    value={stats.monthCollection} 
                    icon={FaCheckCircle} 
                    color="bg-emerald-500 text-emerald-600"
                    subText="Receipts in current month"
                />
                <StatCard 
                    title="Collection Rate" 
                    value={stats.collectionPercentage} 
                    icon={FaChartLine} 
                    color="bg-indigo-500 text-indigo-600"
                    subText={`${stats.collectionPercentage.toFixed(1)}% of total targets`}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Trend Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-6">Collection Trend (Last 6 Months)</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trendData}>
                                <defs>
                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                    formatter={(value) => [`₹${value.toLocaleString()}`, 'Amount']}
                                />
                                <Area type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Distribution Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-6">Fee Type Distribution</h3>
                    <div className="h-80 relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={distData}
                                    innerRadius={80}
                                    outerRadius={120}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {distData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FeeDashboard;
