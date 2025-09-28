import express from 'express';
import { getReportedResources, reviewReport } from '../controllers/reportController.js';
// import auth middleware as needed
const router = express.Router();

router.get('/', getReportedResources); // View reported resources (admin/moderator)
router.put('/:reportId', reviewReport); // Approve/reject reported resource

export default router;
