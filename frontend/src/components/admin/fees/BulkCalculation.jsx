import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaPlay, FaCheckCircle, FaExclamationCircle, FaUserCircle, FaBuilding, FaLayerGroup } from 'react-icons/fa';
import { adminAPI } from '../../../services/api';
import toast from 'react-hot-toast';

const BulkCalculation = () => {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [hostels, setHostels] = useState([]);
    const [selectedHostels, setSelectedHostels] = useState([]);
    const [selectedYears, setSelectedYears] = useState([]);
    const [isCalculating, setIsCalculating] = useState(false);
    const [result, setResult] = useState(null);

    const months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const studentYears = ["1st", "2nd", "3rd", "Final"];

    useEffect(() => {
        fetchHostels();
    }, []);

    const fetchHostels = async () => {
        try {
            const res = await adminAPI.getAllHostels();
            setHostels(res.data);
        } catch (error) {
            toast.error('Failed to load hostels');
        }
    };

    const handleBulkCalculate = async () => {
        try {
            setIsCalculating(true);
            setResult(null);
            
            const payload = {
                hostelIds: selectedHostels,
                studentYears: selectedYears
            };

            await adminAPI.bulkCalculateFees(month, year, payload);
            toast.success('Bulk calculation finished');
            setResult({
                status: 'success',
                message: `Successfully processed fees for ${months[month-1]} ${year}.`,
                details: `Filters used: ${selectedHostels.length ? selectedHostels.length + ' Hostels' : 'All Hostels'}, ${selectedYears.length ? selectedYears.length + ' Batches' : 'All Batches'}`
            });
        } catch (error) {
            console.error(error);
            toast.error('Bulk calculation failed');
            setResult({
                status: 'error',
                message: 'Failed to process bulk fees. Please check if rates are set.'
            });
        } finally {
            setIsCalculating(false);
        }
    };

    const toggleSelection = (list, setList, item) => {
        if (list.includes(item)) {
            setList(list.filter(i => i !== item));
        } else {
            setList([...list, item]);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 rounded-xl bg-indigo-100 text-indigo-600">
                        <FaLayerGroup size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Bulk Fee Calculation</h2>
                        <p className="text-sm text-gray-500">Calculate mess fees for entire groups of students at once</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Month</label>
                            <select 
                                value={month}
                                onChange={(e) => setMonth(parseInt(e.target.value))}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {months.map((m, i) => (
                                    <option key={m} value={i + 1}>{m}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Year</label>
                            <input 
                                type="number"
                                value={year}
                                onChange={(e) => setYear(parseInt(e.target.value))}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <FaBuilding /> Hostels (Select Multiple)
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {hostels.map(h => (
                                <button
                                    key={h.id}
                                    onClick={() => toggleSelection(selectedHostels, setSelectedHostels, h.id)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                        selectedHostels.includes(h.id) 
                                        ? 'bg-blue-600 text-white shadow-md' 
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                                >
                                    {h.name}
                                </button>
                            ))}
                            <button
                                onClick={() => setSelectedHostels([])}
                                className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-400 hover:bg-gray-50 transition-all"
                            >
                                Select All
                            </button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <FaUserCircle /> Student Batches
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {studentYears.map(y => (
                                <button
                                    key={y}
                                    onClick={() => toggleSelection(selectedYears, setSelectedYears, y)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                        selectedYears.includes(y) 
                                        ? 'bg-indigo-600 text-white shadow-md' 
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                                >
                                    {y} Year
                                </button>
                            ))}
                            <button
                                onClick={() => setSelectedYears([])}
                                className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-400 hover:bg-gray-50 transition-all"
                            >
                                Select All
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={handleBulkCalculate}
                        disabled={isCalculating}
                        className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 text-white font-bold text-lg shadow-lg transition-all ${
                            isCalculating ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:scale-[1.02] active:scale-95'
                        }`}
                    >
                        {isCalculating ? (
                            <><div className="animate-spin w-6 h-6 border-4 border-white border-b-transparent rounded-full" /> Calculating...</>
                        ) : (
                            <><FaPlay /> Start Bulk Calculation</>
                        )}
                    </button>
                </div>
            </div>

            {result && (
                <motion.div 
                    initial={{ opacity: 0, y: 10 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-6 rounded-2xl border flex items-start gap-4 ${
                        result.status === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'
                    }`}
                >
                    {result.status === 'success' ? <FaCheckCircle size={28} className="mt-1 flex-shrink-0" /> : <FaExclamationCircle size={28} className="mt-1 flex-shrink-0" />}
                    <div>
                        <h4 className="font-bold text-lg">{result.message}</h4>
                        <p className="text-sm opacity-80 mt-1">{result.details}</p>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default BulkCalculation;
