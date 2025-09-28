import express from 'express';
import {
  getReplies,
  createReply,
  updateReply,
  deleteReply,
  reportReply,
  likeReply,
  unlikeReply
} from '../controllers/replyController.js';
// import auth middleware as needed
const router = express.Router();

router.get('/:postId', getReplies); // View all replies for a forum post
router.post('/:postId', createReply); // Create reply
router.put('/edit/:replyId', updateReply); // Update reply
router.delete('/delete/:replyId', deleteReply); // Delete reply
router.post('/:replyId/report', reportReply); // Report reply
router.post('/:replyId/like', likeReply); // Like reply
router.post('/:replyId/unlike', unlikeReply); // Unlike reply

export default router;
