import { templateRepository } from '../repositories/template.repository';
import { cacheService } from './cache.service';
import { CACHE_TTL } from '../utils/constants';
import type { ITemplate } from '../models/template.model';

/** Templates are read-heavy and change rarely → cached behind Redis (cache-aside). */
class TemplateService {
  listAll(): Promise<ITemplate[]> {
    return cacheService.remember('templates:all', CACHE_TTL.TEMPLATES, () =>
      templateRepository.find({}, { sort: { premium: 1, name: 1 } }),
    );
  }

  listForCountry(country: string): Promise<ITemplate[]> {
    return cacheService.remember(`templates:country:${country}`, CACHE_TTL.TEMPLATES, () =>
      templateRepository.findForCountry(country),
    );
  }

  async create(data: Partial<ITemplate>): Promise<ITemplate> {
    const tpl = await templateRepository.create(data);
    await cacheService.del('templates:all'); // invalidate on write
    return tpl;
  }
}

export const templateService = new TemplateService();
