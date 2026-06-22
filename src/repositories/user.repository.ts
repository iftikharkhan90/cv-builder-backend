import { BaseRepository } from './base.repository';
import { UserModel, type IUser } from '../models/user.model';

class UserRepository extends BaseRepository<IUser> {
  constructor() {
    super(UserModel);
  }

  /** Email lookups need the password explicitly (it's `select:false` by default). */
  findByEmailWithPassword(email: string): Promise<IUser | null> {
    return this.model.findOne({ email: email.toLowerCase() }).select('+password').exec();
  }

  findByEmail(email: string): Promise<IUser | null> {
    return this.model.findOne({ email: email.toLowerCase() }).exec();
  }

  /** Atomic credit decrement — guarded so we never go negative under concurrency. */
  async decrementCredits(userId: string, amount: number): Promise<IUser | null> {
    return this.model
      .findOneAndUpdate(
        { _id: userId, aiCredits: { $gte: amount } },
        { $inc: { aiCredits: -amount } },
        { new: true },
      )
      .exec();
  }

  bumpRefreshTokenVersion(userId: string): Promise<IUser | null> {
    return this.model
      .findByIdAndUpdate(userId, { $inc: { refreshTokenVersion: 1 } }, { new: true })
      .exec();
  }
}

// Exported as a singleton; the service layer imports this instance (composition root
// kept simple — for heavier testing this is where a DI container would slot in).
export const userRepository = new UserRepository();
