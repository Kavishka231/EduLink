import mongoose from 'mongoose';
// Switched to bcryptjs (pure JS) to avoid native module install issues
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  name: { 
    type: String, 
    required: true 
  },
  role: { 
    type: String, 
    enum: ['student', 'tutor', 'admin'], 
    default: 'student' 
  },
  enrolledModules: [{ 
    type: String // Module IDs/names that user is enrolled in
  }],
  profile: {
    bio: String,
    avatar: String,
    department: String,
    yearOfStudy: Number
  },
  isActive: { 
    type: Boolean, 
    default: true 
  }
}, { timestamps: true });

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Check if user is admin or moderator
UserSchema.virtual('isAdmin').get(function() {
  return this.role === 'admin';
});

UserSchema.virtual('isModerator').get(function() {
  return this.role === 'admin' || this.role === 'tutor';
});

export default mongoose.model('User', UserSchema);