import mongoose from 'mongoose';

const ForumReplySchema = new mongoose.Schema({
  post_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumPost', required: true },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, default: null },
  content: String,
  likeCount: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('ForumReply', ForumReplySchema);
