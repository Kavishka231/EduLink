import mongoose from 'mongoose';

const ForumVoteSchema = new mongoose.Schema({
  post_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumPost' },
  reply_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumReply' },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vote_type: { type: String, enum: ['up', 'down'], required: true }
}, { timestamps: true });

export default mongoose.model('ForumVote', ForumVoteSchema);
