import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Authentication middleware
// TEMP: authentication disabled globally (always allows request)
export const authenticate = async (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) {
    // Instead of denying, just log.
    console.log('[AUTH DISABLED] No token provided; allowing anonymous access');
  }
  // Skip validation entirely
  next();
};

// Authorization middleware for roles
export const authorize = (roles = []) => {
  return (req, res, next) => {
    // Authorization disabled; always allow
    if (roles.length) {
      console.log('[AUTH DISABLED] Skipping role check for roles:', roles);
    }
    next();
  };
};

// Check if user can access module content
export const checkModuleAccess = async (req, res, next) => {
  try {
    const { moduleId } = req.params;
    
    // Access control disabled
    console.log('[AUTH DISABLED] Skipping module access check for module', moduleId);
    next();
  } catch (error) {
    res.status(500).json({ error: 'Error checking module access.' });
  }
};