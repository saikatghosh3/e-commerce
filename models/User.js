import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: String,
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    avatar: String,
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

// Case-insensitive prefix-search indexes (used with CI_COLLATION queries).
userSchema.index(
  { name: 1 },
  { collation: { locale: 'en', strength: 2 } }
);
userSchema.index(
  { email: 1 },
  { collation: { locale: 'en', strength: 2 } }
);
userSchema.index(
  { phone: 1 },
  { collation: { locale: 'en', strength: 2 } }
);

export default mongoose.models.User || mongoose.model('User', userSchema);
