import express from 'express';
import { register, login, getProfile, updateProfile } from '../controllers/authController.js';
// Auth temporarily disabled for profile endpoints (no token required)

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Temporarily public profile routes (NO AUTH) - revisit for security later
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

export default router;