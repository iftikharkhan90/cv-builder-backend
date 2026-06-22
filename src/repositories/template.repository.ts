import { BaseRepository } from './base.repository';
import { TemplateModel, type ITemplate } from '../models/template.model';

class TemplateRepository extends BaseRepository<ITemplate> {
  constructor() {
    super(TemplateModel);
  }

  /** Templates available for a country: those with no restriction OR explicitly listing it. */
  findForCountry(country: string): Promise<ITemplate[]> {
    return this.model
      .find({ $or: [{ countriesSupported: { $size: 0 } }, { countriesSupported: country }] })
      .sort({ premium: 1, name: 1 })
      .exec();
  }
}

export const templateRepository = new TemplateRepository();
