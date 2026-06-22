/**
 * Idempotent seed: an admin user + a starter set of templates. Run via `npm run seed`.
 * Safe to re-run — uses upserts / existence checks.
 */
import { connectDatabase, disconnectDatabase } from '../config/database';
import { disconnectRedis } from '../config/redis';
import { UserModel } from '../models/user.model';
import { TemplateModel } from '../models/template.model';
import { logger } from '../config/logger';
import { SubscriptionPlan, UserRole } from '../types';
import { PLAN_LIMITS } from '../utils/constants';

const TEMPLATES = [
  { name: 'Classic ATS', slug: 'classic-ats', thumbnail: '/templates/classic.png', premium: false, countriesSupported: [] },
  { name: 'Modern Professional', slug: 'modern-pro', thumbnail: '/templates/modern.png', premium: false, countriesSupported: [] },
  { name: 'Europass EU', slug: 'europass-eu', thumbnail: '/templates/europass.png', premium: true, countriesSupported: ['Germany', 'France', 'Poland', 'Portugal'] },
  { name: 'Rirekisho JP', slug: 'rirekisho-jp', thumbnail: '/templates/rirekisho.png', premium: true, countriesSupported: ['Japan'] },
  { name: 'Gulf Executive', slug: 'gulf-exec', thumbnail: '/templates/gulf.png', premium: true, countriesSupported: ['UAE'] },
];

async function seed(): Promise<void> {
  await connectDatabase();

  const adminEmail = 'admin@resumai.app';
  const existingAdmin = await UserModel.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await UserModel.create({
      name: 'Platform Admin',
      email: adminEmail,
      password: 'Admin123!', // hashed by pre-save hook; change immediately in prod
      role: UserRole.ADMIN,
      subscription: SubscriptionPlan.ENTERPRISE,
      aiCredits: PLAN_LIMITS[SubscriptionPlan.ENTERPRISE].credits,
      isVerified: true,
    });
    logger.info(`Seeded admin user: ${adminEmail} / Admin123!`);
  }

  for (const t of TEMPLATES) {
    await TemplateModel.updateOne({ slug: t.slug }, { $setOnInsert: t }, { upsert: true });
  }
  logger.info(`Seeded ${TEMPLATES.length} templates`);

  await disconnectDatabase();
  await disconnectRedis();
  process.exit(0);
}

seed().catch((err) => {
  logger.error('Seed failed', err);
  process.exit(1);
});
