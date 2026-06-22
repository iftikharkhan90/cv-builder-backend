import { Schema, model, type Document, type Types } from 'mongoose';
import { SubscriptionPlan, SubscriptionStatus } from '../types';

export interface ISubscription extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  plan: SubscriptionPlan;
  credits: number;
  status: SubscriptionStatus;
  currentPeriodEnd?: Date;
  providerCustomerId?: string; // e.g. Stripe customer id
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    plan: { type: String, enum: Object.values(SubscriptionPlan), default: SubscriptionPlan.FREE },
    credits: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: Object.values(SubscriptionStatus),
      default: SubscriptionStatus.ACTIVE,
    },
    currentPeriodEnd: Date,
    providerCustomerId: String,
  },
  { timestamps: true },
);

export const SubscriptionModel = model<ISubscription>('Subscription', subscriptionSchema);
