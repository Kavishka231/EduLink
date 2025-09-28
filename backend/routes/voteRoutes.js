import express from 'express';
import { vote } from '../controllers/voteController.js';
// import auth middleware as needed
const router = express.Router();

router.post('/', vote); // Vote on post or reply

export default router;
