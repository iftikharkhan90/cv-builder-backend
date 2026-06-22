import { userRepository } from '../repositories/user.repository';
import { UserModel } from '../models/user.model';
import { ResumeModel } from '../models/resume.model';
import { ApiError } from '../utils/ApiError';
import type { SubscriptionPlan, UserRole } from '../types';
import { PLAN_LIMITS } from '../utils/constants';

/** Admin-only operations. Authorization is enforced at the route via rbac middleware. */
class AdminService {
  async listUsers(page = 1, limit = 20, search?: string) {
    const filter = search
      ? { $or: [{ email: { $regex: search, $options: 'i' } }, { name: { $regex: search, $options: 'i' } }] }
      : {};
    const [items, total] = await Promise.all([
      UserModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).exec(),
      UserModel.countDocuments(filter).exec(),
    ]);
    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 } };
  }

  /** Platform-wide metrics for the admin dashboard. */
  async metrics() {
    const [users, resumes, planAgg] = await Promise.all([
      UserModel.countDocuments().exec(),
      ResumeModel.countDocuments().exec(),
      UserModel.aggregate<{ _id: string; count: number }>([
        { $group: { _id: '$subscription', count: { $sum: 1 } } },
      ]),
    ]);
    return {
      totalUsers: users,
      totalResumes: resumes,
      planBreakdown: planAgg.reduce<Record<string, number>>((acc, r) => {
        acc[r._id] = r.count;
        return acc;
      }, {}),
    };
  }

  async updateUserRole(userId: string, role: UserRole) {
    const user = await userRepository.updateById(userId, { role });
    if (!user) throw ApiError.notFound('User not found');
    return user;
  }

  /** Manually adjust a user's plan + credit grant (e.g. support/comp). */
  async setPlan(userId: string, plan: SubscriptionPlan) {
    const user = await userRepository.updateById(userId, {
      subscription: plan,
      aiCredits: PLAN_LIMITS[plan].credits,
    });
    if (!user) throw ApiError.notFound('User not found');
    return user;
  }

  async deleteUser(userId: string): Promise<void> {
    const user = await userRepository.deleteById(userId);
    if (!user) throw ApiError.notFound('User not found');
    await ResumeModel.deleteMany({ userId }).exec(); // cascade delete owned resumes
  }
}

export const adminService = new AdminService();
