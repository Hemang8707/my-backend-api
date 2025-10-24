// Enhanced ProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const userData = localStorage.getItem('userData');
  
  // Check if user data exists and is valid
  let parsedUserData = null;
  try {
    parsedUserData = userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Invalid user data in localStorage:', error);
    // Clear invalid data
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userData');
  }
  
  // Validate that user data has required fields
  const hasValidUserData = parsedUserData && 
    parsedUserData.id && 
    parsedUserData.dealerCode && 
    parsedUserData.dealerName;
  
  if (!isAuthenticated || !hasValidUserData) {
    // Clear any invalid authentication state
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userData');
    
    console.log('🚫 Authentication failed - redirecting to signin');
    
    // Redirect to signin page if not authenticated
    return <Navigate to="/" replace />;
  }
  
  // Log successful authentication (for debugging)
  console.log('✅ Authentication verified for dealer:', parsedUserData.dealerName);
  
  return children;
};

export default ProtectedRoute;