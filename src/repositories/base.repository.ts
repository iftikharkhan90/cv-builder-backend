import type {
  FilterQuery,
  Model,
  ProjectionType,
  QueryOptions,
  UpdateQuery,
  Document,
} from 'mongoose';

/**
 * Generic repository encapsulating Mongoose access.
 *
 * SOLID rationale:
 *  - Single Responsibility: persistence only — no business rules live here.
 *  - Dependency Inversion: services depend on repository abstractions, not on
 *    Mongoose. We can later swap the data source or wrap with caching without
 *    touching the service layer.
 *  - Open/Closed: concrete repos extend this and add entity-specific queries.
 */
export abstract class BaseRepository<T extends Document> {
  protected constructor(protected readonly model: Model<T>) {}

  create(payload: Partial<T>): Promise<T> {
    return this.model.create(payload) as unknown as Promise<T>;
  }

  findById(id: string, projection?: ProjectionType<T>): Promise<T | null> {
    return this.model.findById(id, projection).exec();
  }

  findOne(filter: FilterQuery<T>, projection?: ProjectionType<T>): Promise<T | null> {
    return this.model.findOne(filter, projection).exec();
  }

  find(
    filter: FilterQuery<T> = {},
    options: QueryOptions<T> = {},
    projection?: ProjectionType<T>,
  ): Promise<T[]> {
    return this.model.find(filter, projection, options).exec();
  }

  count(filter: FilterQuery<T> = {}): Promise<number> {
    return this.model.countDocuments(filter).exec();
  }

  updateById(id: string, update: UpdateQuery<T>): Promise<T | null> {
    return this.model.findByIdAndUpdate(id, update, { new: true, runValidators: true }).exec();
  }

  deleteById(id: string): Promise<T | null> {
    return this.model.findByIdAndDelete(id).exec();
  }

  exists(filter: FilterQuery<T>): Promise<boolean> {
    return this.model.exists(filter).then((r) => Boolean(r));
  }
}
