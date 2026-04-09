// src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const username = localStorage.getItem('username');
    const userId = localStorage.getItem('userId');

    if (token && role && username) {
      setUser({ role, username, userId });
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);
const login = async (username, password) => {
  try {
    const response = await authAPI.login(username, password);
    const { token, role, name, id, wardenId, wardenName, assignedHostel, assignedFloor } = response.data;

    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    localStorage.setItem('username', name);
    localStorage.setItem('userId', id);
    
    // Store warden specific info
    if (role === 'WARDEN') {
      localStorage.setItem('wardenId', wardenId);
      localStorage.setItem('wardenName', wardenName || name);
      localStorage.setItem('assignedHostel', assignedHostel || '');
      localStorage.setItem('assignedFloor', assignedFloor || '');
      localStorage.setItem('wardenFloorId', assignedFloor || '');
      localStorage.setItem('wardenHostel', assignedHostel || '');
    }

    setUser({ token, role, name: name, id });
    setIsAuthenticated(true);

    // Redirect based on role
    if (role === 'ADMIN') {
      navigate('/admin/dashboard');
    } else if (role === 'WARDEN') {
      navigate('/warden/dashboard');
    } else if (role === 'STUDENT') {
      navigate('/student/dashboard');
    }

    return { success: true, role };
  } catch (error) {
    console.error('Login failed:', error);
    return { 
      success: false, 
      error: error.response?.data?.message || 'Login failed. Please try again.' 
    };
  }
};

  const logout = () => {
    authAPI.logout();
    setUser(null);
    setIsAuthenticated(false);
    navigate('/login');
  };

  const hasRole = (roles) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};