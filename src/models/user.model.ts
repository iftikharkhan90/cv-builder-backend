import { Schema, model, type Document, type Types } from 'mongoose';
import bcrypt from 'bcryptjs';
import { SubscriptionPlan, UserRole } from '../types';
import { PLAN_LIMITS } from '../utils/constants';

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string;
  aiCredits: number;
  subscription: SubscriptionPlan;
  isVerified: boolean;
  refreshTokenVersion: number; // bumped on "logout everywhere" / password change
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    // `select: false` => password never leaves the DB unless explicitly requested.
    password: { type: String, required: true, select: false, minlength: 8 },
    role: { type: String, enum: Object.values(UserRole), default: UserRole.USER, index: true },
    avatar: { type: String },
    aiCredits: { type: Number, default: PLAN_LIMITS[SubscriptionPlan.FREE].credits, min: 0 },
    subscription: {
      type: String,
      enum: Object.values(SubscriptionPlan),
      default: SubscriptionPlan.FREE,
    },
    isVerified: { type: Boolean, default: false },
    refreshTokenVersion: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        // Strip sensitive/internal fields from any serialized user.
        delete ret.password;
        delete ret.refreshTokenVersion;
        delete ret.__v;
        return ret;
      },
    },
  },
);

// Hash on create/update. Centralizing here guarantees no plaintext is ever persisted.
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

export const UserModel = model<IUser>('User', userSchema);
