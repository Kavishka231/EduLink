import mongoose from 'mongoose';

const ModuleSchema = new mongoose.Schema({
  moduleCode: { 
    type: String, 
    required: true, 
    unique: true 
  },
  name: { 
    type: String, 
    required: true 
  },
  description: String,
  department: String,
  credits: { 
    type: Number, 
    default: 0 
  },
  instructor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  enrolledStudents: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  isActive: { 
    type: Boolean, 
    default: true 
  }
}, { timestamps: true });

export default mongoose.model('Module', ModuleSchema);