import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  getForumPosts,
  getForumPostById,
  createForumPost,
  updateForumPost,
  deleteForumPost,
  reportForumPost,
  approveReport,
  rejectReport,
  likePost,
  unlikePost
} from '../controllers/forumController.js';
// import auth middleware as needed
const router = express.Router();

// Attachment storage (images only for now)
const threadUploadDir = process.env.THREAD_UPLOAD_DIR || path.join('public','uploads','threads');
if (!fs.existsSync(threadUploadDir)) {
  fs.mkdirSync(threadUploadDir, { recursive: true });
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, threadUploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random()*1e9);
    const safeOrig = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g,'_');
    cb(null, unique + '-' + safeOrig);
  }
});
const fileFilter = (req, file, cb) => {
  if (/^image\//.test(file.mimetype)) cb(null, true); else cb(new Error('Invalid file type - images only'));
};
const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024, files: 5 } });

router.get('/', getForumPosts); // View all forum posts for a module
router.get('/:postId', getForumPostById); // View forum post details (with replies)
router.post('/', upload.array('attachments', 5), createForumPost); // Create forum post with attachments
router.put('/:postId', updateForumPost); // Update forum post
router.delete('/:postId', deleteForumPost); // Delete forum post
router.post('/:postId/report', reportForumPost); // Report forum post
router.post('/:postId/reports/:reportId/approve', approveReport); // Approve report (hide post)
router.post('/:postId/reports/:reportId/reject', rejectReport); // Reject report
router.post('/:postId/like', likePost); // Like post
router.post('/:postId/unlike', unlikePost); // Unlike post

export default router;
