import express from 'express';
import { getNotifications, markAsRead } from '../controllers/notificationController.js';
// import auth middleware as needed
const router = express.Router();

router.get('/', getNotifications); // View notifications
router.put('/:notificationId/read', markAsRead); // Mark notification as read

export default router;
