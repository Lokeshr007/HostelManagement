import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChartBar, FaUsers, FaTable, FaFileAlt, FaBalanceScale, FaCogs } from 'react-icons/fa';
import FeeDashboard from '../../components/admin/fees/FeeDashboard';
import StudentFeeList from '../../components/admin/fees/StudentFeeList';
import FeeRateManagement from '../../components/admin/fees/FeeRateManagement';
import BulkCalculation from '../../components/admin/fees/BulkCalculation';

const AdminFeeManagement = () => {
    const [activeTab, setActiveTab] = useState('dashboard');

    const tabs = [
        { id: 'dashboard', label: 'Dashboard', icon: FaChartBar },
        { id: 'students', label: 'Student Fees', icon: FaUsers },
        { id: 'rates', label: 'Monthly Rates', icon: FaTable },
        { id: 'bulk', label: 'Bulk Calculate', icon: FaCogs },
        { id: 'reports', label: 'Reports', icon: FaFileAlt },
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'dashboard': return <FeeDashboard />;
            case 'students': return <StudentFeeList />;
            case 'rates': return <FeeRateManagement />;
            case 'bulk': return <BulkCalculation />;
            case 'reports': return (
                <div className="flex flex-col items-center justify-center h-96 text-gray-500 bg-white rounded-3xl border border-dashed border-gray-200">
                    <FaFileAlt size={48} className="mb-4 opacity-20" />
                    <p className="text-lg font-medium">Reporting Module Coming Soon</p>
                    <p className="text-sm">Detailed PDF/Excel exports are being finalized.</p>
                </div>
            );
            default: return <FeeDashboard />;
        }
    };

    return (
        <div className="p-2 md:p-6 space-y-8 min-h-screen">
            {/* Header section with rich aesthetics */}
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
            >
                <div>
                    <h1 className="text-4xl font-extrabold text-[#1e293b] leading-tight flex items-center gap-3">
                        Fee Management <span className="text-blue-600 bg-blue-50 px-3 py-1 rounded-2xl text-sm mt-2">v2.0</span>
                    </h1>
                    <p className="text-[#64748b] mt-2 font-medium">Comprehensive control over hostel & mess finances</p>
                </div>
                
                <div className="flex bg-[#f1f5f9] p-1.5 rounded-2xl border border-[#e2e8f0] shadow-inner overflow-x-auto whitespace-nowrap scrollbar-hide max-w-full">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 ${
                                activeTab === tab.id 
                                ? 'bg-white text-blue-600 shadow-sm scale-100' 
                                : 'text-[#64748b] hover:text-[#1e293b] hover:bg-[#e2e8f0] scale-95'
                            }`}
                        >
                            <tab.icon size={16} />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* Main Content Area */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                >
                    {renderTabContent()}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default AdminFeeManagement;