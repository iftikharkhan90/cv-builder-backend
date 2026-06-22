import { BaseRepository } from './base.repository';
import { ResumeModel, type IResume } from '../models/resume.model';
import type { PaginatedMeta } from '../utils/ApiResponse';

interface ListParams {
  userId: string;
  page: number;
  limit: number;
  search?: string;
}

class ResumeRepository extends BaseRepository<IResume> {
  constructor() {
    super(ResumeModel);
  }

  /** Ownership-scoped fetch — services use this to enforce that users only touch their own resumes. */
  findByIdForUser(id: string, userId: string): Promise<IResume | null> {
    return this.model.findOne({ _id: id, userId }).exec();
  }

  async listForUser({ userId, page, limit, search }: ListParams): Promise<{
    items: IResume[];
    meta: PaginatedMeta;
  }> {
    const filter: Record<string, unknown> = { userId };
    if (search) filter.title = { $regex: search, $options: 'i' };

    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.model.countDocuments(filter).exec(),
    ]);

    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    };
  }

  /** Aggregated stats for the dashboard analytics cards (avg ATS, counts). */
  async statsForUser(userId: string) {
    const [agg] = await this.model.aggregate<{
      total: number;
      avgAts: number;
      maxAts: number;
    }>([
      { $match: { userId: this.toObjectId(userId) } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          avgAts: { $avg: '$atsScore' },
          maxAts: { $max: '$atsScore' },
        },
      },
    ]);
    return { total: agg?.total ?? 0, avgAts: Math.round(agg?.avgAts ?? 0), maxAts: agg?.maxAts ?? 0 };
  }

  deleteForUser(id: string, userId: string): Promise<IResume | null> {
    return this.model.findOneAndDelete({ _id: id, userId }).exec();
  }

  private toObjectId(id: string) {
    return new ResumeModel.base.Types.ObjectId(id);
  }
}

export const resumeRepository = new ResumeRepository();
