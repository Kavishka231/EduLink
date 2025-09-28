import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true }, // e.g., "Payment", "Report", "Session"
  message: { type: String, required: true },
  status: { type: String, enum: ['unread', 'read'], default: 'unread' },
  link: { type: String, default: '' } // optional link to the related resource/page
}, { timestamps: true });

export default mongoose.model('Notification', NotificationSchema);
