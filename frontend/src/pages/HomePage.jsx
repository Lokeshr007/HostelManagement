import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaArrowRight, 
  FaCheckCircle,
  FaClock,
  FaShieldAlt,
  FaMoon,
  FaSun
} from 'react-icons/fa';

// Import images
import DiamondHostel from '../assets/diamondboyshostel-1.png';
import EmeraldHostel from '../assets/emeraldboyshostel-1.png';
import PearlHostel from '../assets/peargirlshostel-1.png';
import RubyHostel from '../assets/rubygirlshostel-2.png';
import HostelMess from '../assets/hostelmess-1-1280x275.png';
import ITBlock from '../assets/itblock-1.png';
import ITPark from '../assets/itpark-1.png';
import MBABMEBlock from '../assets/mbashbmeblock-1.png';
import MechBlock from '../assets/mechrablock-1.png';

// Facility Images
import MultiStationGym from '../assets/multistationgym-1.png';
import MultiStationGym2 from '../assets/multistationgym2-1.png';
import LiftFacility from '../assets/lift.png';
import ATMFacility from '../assets/atm.png';
import VendingMachine from '../assets/vending-machine.jpg';
import StudyRoom from '../assets/image.png';

const HomePage = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const hostels = [
    { name: 'Diamond Boys Hostel', image: DiamondHostel, gender: 'Boys', capacity: 350, description: '3 floors with modern amenities' },
    { name: 'Emerald Boys Hostel', image: EmeraldHostel, gender: 'Boys', capacity: 285, description: 'Well-ventilated spacious rooms' },
    { name: 'Ruby Girls Hostel', image: RubyHostel, gender: 'Girls', capacity: 120, description: 'Safe & secure environment' },
    { name: 'Pearl Girls Hostel', image: PearlHostel, gender: 'Girls', capacity: 120, description: 'Home away from home' },
  ];

  const facilities = [
    { 
      name: 'Multi-Station Gym', 
      images: [MultiStationGym, MultiStationGym2], 
      description: 'Modern gym equipment for fitness enthusiasts',
      features: ['Cardio equipment', 'Weight training', 'Professional trainers']
    },
    { 
      name: 'Lift Facility', 
      image: LiftFacility, 
      description: 'Elevator access to all floors',
      features: ['24/7 operation', 'Emergency backup', 'Wheelchair accessible']
    },
    { 
      name: 'ATM Facility', 
      image: ATMFacility, 
      description: 'CUB ATM inside campus for easy banking',
      features: ['24/7 access', 'Secure location', 'Multiple bank support']
    },
    { 
      name: 'Vending Machine', 
      image: VendingMachine, 
      description: 'Quick snacks & beverages available',
      features: ['24/7 availability', 'Cashless payments', 'Healthy options']
    },
    { 
      name: 'Study Room', 
      image: StudyRoom, 
      description: 'Dedicated quiet study areas',
      features: ['AC rooms', 'Wi-Fi enabled', '24/7 access']
    },
  ];

  const messTimings = [
    { meal: 'Breakfast', time: '8:00 - 9:15 AM', years: 'All Years' },
    { meal: 'Lunch (1st & 2nd Year)', time: '12:00 - 1:00 PM', years: '1st & 2nd Year' },
    { meal: 'Lunch (3rd & 4th Year)', time: '1:00 - 2:00 PM', years: '3rd & 4th Year' },
    { meal: 'Dinner', time: '7:00 - 8:30 PM', years: 'All Years' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled ? 'bg-white shadow-lg py-2' : 'bg-gradient-to-r from-blue-900 to-purple-900 py-4'
      }`}>
        <div className="container mx-auto px-6 flex justify-between items-center">
          <div className={`text-2xl font-bold ${scrolled ? 'text-blue-800' : 'text-white'}`}>
            ESEC Hostel Management
          </div>
          <div className="space-x-6">
            <Link to="/" className={`${scrolled ? 'text-gray-700 hover:text-blue-600' : 'text-white hover:text-gray-200'} transition`}>Home</Link>
            <Link to="/login" className={`px-5 py-2 ${scrolled ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-white text-blue-900 hover:bg-gray-100'} rounded-lg transition`}>
              Login
            </Link>
            <Link to="/register" className={`px-5 py-2 border-2 ${scrolled ? 'border-blue-600 text-blue-600 hover:bg-blue-50' : 'border-white text-white hover:bg-white/10'} rounded-lg transition`}>
              Register
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center bg-gradient-to-r from-blue-900 to-purple-900 text-white">
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative z-10 text-center px-6">
          <motion.h1 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-bold mb-4"
          >
            Welcome to ESEC
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-xl md:text-2xl mb-8"
          >
            Erode Sengunthar Engineering College<br/>
            Hostel Management System
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <Link 
              to="/login" 
              className="inline-flex items-center gap-2 px-8 py-3 bg-orange-500 rounded-full text-lg font-semibold hover:bg-orange-600 transition"
            >
              Get Started <FaArrowRight />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* College Blocks Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-bold text-center mb-4"
          >
            Our Campus
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-center text-gray-600 mb-12"
          >
            State-of-the-art infrastructure for holistic education
          </motion.p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { img: ITBlock, title: 'Administrative & CSE Block', desc: 'IT Block with modern laboratories and smart classrooms' },
              { img: MBABMEBlock, title: 'MBA & BME & S&H Block', desc: 'Management, Biomedical & Science blocks with advanced labs' },
              { img: MechBlock, title: 'Mechanical & Robotics Block', desc: 'Advanced engineering labs with robotics facilities' },
              { img: ITPark, title: 'IT Park & CSE Block', desc: 'Technology incubation center and innovation hub' },
            ].map((block, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition"
              >
                <div className="relative overflow-hidden">
                  <img src={block.img} alt={block.title} className="w-full h-72 object-cover group-hover:scale-105 transition duration-500"/>
                </div>
                <div className="p-6 bg-white">
                  <h3 className="font-bold text-xl mb-2">{block.title}</h3>
                  <p className="text-gray-600">{block.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Hostels Section */}
      <section className="py-16 bg-gray-100">
        <div className="container mx-auto px-6">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-bold text-center mb-4"
          >
            Our Hostels
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-center text-gray-600 mb-12"
          >
            Home away from home - Comfortable, Safe & Secure
          </motion.p>
          
          {/* Mess Banner */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="mb-12 rounded-xl overflow-hidden shadow-lg"
          >
            <img src={HostelMess} alt="Hostel Mess" className="w-full h-48 object-cover"/>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {hostels.map((hostel, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition group"
              >
                <div className="relative overflow-hidden">
                  <img src={hostel.image} alt={hostel.name} className="w-full h-56 object-cover group-hover:scale-105 transition duration-500"/>
                  <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 rounded-full text-sm font-semibold">
                    {hostel.gender === 'Boys' ? '👨 Boys' : '👩 Girls'}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-xl mb-2">{hostel.name}</h3>
                  <p className="text-gray-600 text-sm mb-2">{hostel.description}</p>
                  <p className="text-gray-700">📊 Capacity: {hostel.capacity} students</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Wi-Fi</span>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">RO Water</span>
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">Solar Heater</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mess Timings Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-bold text-center mb-4"
          >
            Mess Timings
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-center text-gray-600 mb-12"
          >
            Healthy & nutritious meals served daily
          </motion.p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {messTimings.map((timing, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="text-center p-6 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl shadow"
              >
                <div className="text-3xl mb-3">
                  {timing.meal === 'Breakfast' && '🍳'}
                  {timing.meal.includes('Lunch') && '🍛'}
                  {timing.meal === 'Dinner' && '🍽️'}
                </div>
                <h3 className="font-bold text-lg mb-2">{timing.meal}</h3>
                <p className="text-2xl font-semibold text-orange-600">{timing.time}</p>
                <p className="text-sm text-gray-500 mt-2">{timing.years}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities Section with Images */}
      <section className="py-16 bg-gray-100">
        <div className="container mx-auto px-6">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-bold text-center mb-4"
          >
            Student Facilities
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-center text-gray-600 mb-12"
          >
            World-class amenities for a comfortable stay
          </motion.p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {facilities.map((facility, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition"
              >
                <div className="relative h-64 overflow-hidden">
                  <img 
                    src={facility.image || facility.images?.[0]} 
                    alt={facility.name} 
                    className="w-full h-full object-cover hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-xl mb-2">{facility.name}</h3>
                  <p className="text-gray-600 mb-3">{facility.description}</p>
                  <div className="space-y-2">
                    {facility.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                        <FaCheckCircle className="text-green-500 text-xs" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Rules & Regulations */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-bold text-center mb-12"
          >
            Hostel Rules & Regulations
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-xl shadow"
            >
              <h3 className="font-bold text-xl mb-4 text-red-700 flex items-center gap-2">
                <FaShieldAlt /> Strictly Prohibited
              </h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start gap-2"><span className="text-red-500">✗</span> Ragging in any form</li>
                <li className="flex items-start gap-2"><span className="text-red-500">✗</span> Playing cards / gambling</li>
                <li className="flex items-start gap-2"><span className="text-red-500">✗</span> Loud music during study hours</li>
                <li className="flex items-start gap-2"><span className="text-red-500">✗</span> Affixing posters/wallpapers on walls</li>
                <li className="flex items-start gap-2"><span className="text-red-500">✗</span> Unauthorized meetings in hostel</li>
              </ul>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl shadow"
            >
              <h3 className="font-bold text-xl mb-4 text-green-700 flex items-center gap-2">
                <FaClock /> Important Rules
              </h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start gap-2"><FaCheckCircle className="text-green-500 mt-1" /> Study hours: 8:30 PM - 10:30 PM</li>
                <li className="flex items-start gap-2"><FaCheckCircle className="text-green-500 mt-1" /> Boys return before 8:30 PM</li>
                <li className="flex items-start gap-2"><FaCheckCircle className="text-green-500 mt-1" /> Girls return before 6:30 PM</li>
                <li className="flex items-start gap-2"><FaCheckCircle className="text-green-500 mt-1" /> No cell phones during study hours</li>
                <li className="flex items-start gap-2"><FaCheckCircle className="text-green-500 mt-1" /> Permission required for going home</li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-gradient-to-r from-blue-900 to-purple-900 text-white">
        <div className="container mx-auto px-6 text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-bold mb-4"
          >
            Ready to Begin Your Journey?
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl mb-8"
          >
            Join our vibrant hostel community today!
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Link 
              to="/register" 
              className="inline-flex items-center gap-2 px-8 py-3 bg-orange-500 rounded-full text-lg font-semibold hover:bg-orange-600 transition"
            >
              Register Now <FaArrowRight />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-xl mb-4">ESEC</h3>
              <p className="text-gray-400">Erode Sengunthar Engineering College<br/>Perundurai, Erode - 638057</p>
              <p className="text-gray-400 mt-2">Approved by AICTE, Affiliated to Anna University</p>
            </div>
            <div>
              <h3 className="font-bold text-xl mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/" className="hover:text-white transition">Home</Link></li>
                <li><Link to="/login" className="hover:text-white transition">Login</Link></li>
                <li><Link to="/register" className="hover:text-white transition">Register</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-xl mb-4">Contact Info</h3>
              <p className="text-gray-400">📞 Phone: 04294 - 224444</p>
              <p className="text-gray-400">📧 Email: info@esec.ac.in</p>
              <p className="text-gray-400">📍 Location: Perundurai, Erode</p>
            </div>
            <div>
              <h3 className="font-bold text-xl mb-4">Emergency</h3>
              <p className="text-gray-400">🚑 Ambulance: 108</p>
              <p className="text-gray-400">👮 Police: 100</p>
              <p className="text-gray-400">🏥 College Medical: 04294-224500</p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2026 ESEC Hostel Management System. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;