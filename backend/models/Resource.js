import mongoose from 'mongoose';

const ResourceSchema = new mongoose.Schema({
  uploaded_by: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: false 
  },
  uploaderName: { // For anonymous uploads
    type: String
  },
  title: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String, 
    required: true 
  },
  module: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Module', 
    required: false 
  },
  moduleName: { // Fallback plain module text if no Module document
    type: String
  },
  resourceType: { 
    type: String, 
    enum: ['notes', 'past_paper', 'summary', 'presentation', 'assignment_brief', 'other'], 
    required: true 
  },
  fileInfo: {
    originalName: String,
    fileName: String,
    filePath: String,
    fileSize: Number,
    mimeType: String
  },
  tags: [String],
  downloadCount: { 
    type: Number, 
    default: 0 
  },
  viewCount: {
    type: Number,
    default: 0
  },
  isApproved: { 
    type: Boolean, 
    default: true 
  },
  approvedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }
}, { timestamps: true });

// Index for better search performance
ResourceSchema.index({ title: 'text', description: 'text', tags: 'text' });
ResourceSchema.index({ module: 1, resourceType: 1 });

export default mongoose.model('Resource', ResourceSchema);
