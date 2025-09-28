import mongoose from 'mongoose';

const ReportSchema = new mongoose.Schema({
  resource_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', default: null },
  post_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumPost', default: null },
  reply_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumReply', default: null },
  reported_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Reviewed', 'Resolved'], default: 'Pending' }
}, { timestamps: true });

export default mongoose.model('Report', ReportSchema);
