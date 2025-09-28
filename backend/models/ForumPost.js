import mongoose from 'mongoose';

const ForumPostSchema = new mongoose.Schema({
  created_by: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: false, 
    default: null
  },
  posterName: { // For anonymous posting when no user
    type: String,
    default: 'Anonymous'
  },
  module: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Module', 
    required: false, 
    default: null
  },
  title: { 
    type: String, 
    required: true 
  },
  content: { 
    type: String, 
    required: true 
  },
  tags: [String],
  isSticky: { 
    type: Boolean, 
    default: false 
  },
  isLocked: { 
    type: Boolean, 
    default: false 
  },
  viewCount: { 
    type: Number, 
    default: 0 
  },
  replyCount: {
    type: Number,
    default: 0
  },
  lastActivity: { 
    type: Date, 
    default: Date.now 
  },
  moderationStatus: {
    type: String,
    enum: ['Visible','Hidden'],
    default: 'Visible'
  },
  attachments: [{
    originalName: String,
    fileName: String,
    mimeType: String,
    fileSize: Number,
    url: String
  }],
  likeCount: { type: Number, default: 0 }
  ,likedVisitors: [{ type: String }] // store hashed / opaque visitor identifiers
}, { timestamps: true });

// Update lastActivity when post is modified
ForumPostSchema.pre('save', function(next) {
  this.lastActivity = new Date();
  next();
});

// Index for better search performance
ForumPostSchema.index({ title: 'text', content: 'text' });
ForumPostSchema.index({ module: 1, createdAt: -1 });

export default mongoose.model('ForumPost', ForumPostSchema);
