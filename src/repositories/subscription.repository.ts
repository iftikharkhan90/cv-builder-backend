import { BaseRepository } from './base.repository';
import { SubscriptionModel, type ISubscription } from '../models/subscription.model';

class SubscriptionRepository extends BaseRepository<ISubscription> {
  constructor() {
    super(SubscriptionModel);
  }

  findByUser(userId: string): Promise<ISubscription | null> {
    return this.model.findOne({ userId }).exec();
  }

  upsertForUser(userId: string, data: Partial<ISubscription>): Promise<ISubscription | null> {
    return this.model
      .findOneAndUpdate({ userId }, { $set: data }, { new: true, upsert: true })
      .exec();
  }
}

export const subscriptionRepository = new SubscriptionRepository();
