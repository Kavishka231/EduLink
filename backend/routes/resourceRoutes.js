import express from 'express';
import {
  getResources,
  getResourceById,
  uploadResource,
  updateResource,
  deleteResource,
  reportResource,
  downloadResource,
  searchResources
} from '../controllers/resourceController.js';
// Authentication removed for open uploads
import multer from 'multer';
import fs from 'fs';
import path from 'path';

const router = express.Router();

// Upload directory configuration (allows absolute custom path via env)
const ENV_UPLOAD_DIR = process.env.RESOURCE_UPLOAD_DIR; // e.g. C:/EduUploads or /var/data/edulink/resources
// Fallback relative directory inside project
const FALLBACK_UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'resources');
const EFFECTIVE_UPLOAD_DIR = ENV_UPLOAD_DIR ? path.resolve(ENV_UPLOAD_DIR) : FALLBACK_UPLOAD_DIR;

// Ensure directory exists (recursive)
try {
  fs.mkdirSync(EFFECTIVE_UPLOAD_DIR, { recursive: true });
} catch (e) {
  console.error('Failed to create upload directory:', EFFECTIVE_UPLOAD_DIR, e);
}

// Configure multer for file uploads using effective directory
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, EFFECTIVE_UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const sanitizedOriginal = file.originalname.replace(/[^a-zA-Z0-9_.-]/g, '_');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + sanitizedOriginal);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' // XLSX
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
  cb(new Error('Invalid file type. Only PDF, DOC, DOCX, PPT, PPTX, XLSX allowed.'), false);
    }
  }
});

// Public routes
router.get('/', getResources); // View all resources for enrolled modules
router.get('/search', searchResources); // Search resources
router.get('/open-test', (req, res) => res.json({ ok: true, message: 'Resources routes open', time: Date.now() }));
router.get('/:resourceId', getResourceById); // View resource details
router.get('/:resourceId/download', downloadResource); // Download resource

// Open upload and management routes (WARNING: no auth, security risk)
router.post('/', (req, res, next) => { 
  console.log('[RESOURCES] Incoming upload request');
  next();
}, upload.single('file'), (req, res, next) => {
  console.log('[RESOURCES] Multer processed file:', req.file ? ({ originalname: req.file.originalname, mimetype: req.file.mimetype, size: req.file.size }) : 'NO FILE');
  next();
}, uploadResource); // Upload new resource (open)
router.put('/:resourceId', updateResource); // Update resource (open)
router.delete('/:resourceId', deleteResource); // Delete resource (open)
router.post('/:resourceId/report', reportResource); // Report resource (open)

export default router;
