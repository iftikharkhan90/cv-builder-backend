/**
 * Country-specific CV conventions. This is core domain knowledge (ported & typed
 * from the prototype) used by:
 *  - the AI service (to steer prompts per locale),
 *  - the ATS engine (formatting checks),
 *  - the frontend (mirrored copy) for previews.
 * Kept as a typed, frozen record — a single source of truth on the server.
 */
export interface CountryConfig {
  code: string;
  flag: string;
  pages: string;
  photo: boolean;
  personalDetails: boolean;
  includeFields: string[];
  excludeFields: string[];
  style: string;
  font: string;
  sections: string[];
  tips: string[];
  paperSize: 'A4' | 'Letter';
  colorAccent: string;
}

export const COUNTRY_CONFIGS: Readonly<Record<string, CountryConfig>> = Object.freeze({
  Australia: { code: 'AU', flag: '🇦🇺', pages: '1–2', photo: false, personalDetails: false, includeFields: [], excludeFields: ['dob', 'nationality', 'marital', 'visa'], style: 'achievement-focused', font: 'Calibri', sections: ['Summary', 'Experience', 'Education', 'Skills', 'Certifications'], tips: ['Quantify every achievement', 'Use active verbs', 'Tailor to each role', 'LinkedIn URL recommended'], paperSize: 'A4', colorAccent: '#00843D' },
  UAE: { code: 'AE', flag: '🇦🇪', pages: '2–3', photo: true, personalDetails: true, includeFields: ['dob', 'nationality', 'visa', 'marital'], excludeFields: [], style: 'comprehensive', font: 'Arial', sections: ['Objective', 'Personal Details', 'Experience', 'Education', 'Skills', 'Languages', 'Certifications'], tips: ['Photo strongly recommended', 'Include visa status', 'Career objective is essential', 'Mention languages spoken'], paperSize: 'A4', colorAccent: '#C8102E' },
  USA: { code: 'US', flag: '🇺🇸', pages: '1–2', photo: false, personalDetails: false, includeFields: [], excludeFields: ['dob', 'nationality', 'marital', 'visa', 'photo'], style: 'achievement-focused', font: 'Calibri', sections: ['Summary', 'Experience', 'Education', 'Skills'], tips: ['No photo — illegal in many US states', 'No age/nationality info', '1 page for <10 years experience', 'Strong metrics throughout'], paperSize: 'Letter', colorAccent: '#002868' },
  Canada: { code: 'CA', flag: '🇨🇦', pages: '1–2', photo: false, personalDetails: false, includeFields: [], excludeFields: ['dob', 'nationality', 'marital', 'visa'], style: 'achievement-focused', font: 'Calibri', sections: ['Summary', 'Experience', 'Education', 'Skills', 'Certifications'], tips: ['No photo', 'No personal identifiers', 'Both English/French skills noted', 'Include PR/work permit status briefly'], paperSize: 'Letter', colorAccent: '#FF0000' },
  UK: { code: 'GB', flag: '🇬🇧', pages: '2', photo: false, personalDetails: false, includeFields: ['languages'], excludeFields: ['dob', 'nationality', 'marital'], style: 'skill-based', font: 'Arial', sections: ['Profile', 'Experience', 'Education', 'Skills', 'Languages'], tips: ['2 pages max', 'Skill-based profile statement', 'No photo', 'Right to Work statement helpful', 'CEFR levels for languages'], paperSize: 'A4', colorAccent: '#012169' },
  Germany: { code: 'DE', flag: '🇩🇪', pages: '2–3', photo: true, personalDetails: true, includeFields: ['dob', 'nationality', 'marital', 'photo'], excludeFields: [], style: 'detailed-chronological', font: 'Arial', sections: ['Personal Details', 'Career Objective', 'Experience', 'Education', 'Skills', 'Languages', 'Certifications'], tips: ['Professional photo required', 'Include DOB and nationality', 'Reverse chronological is standard', 'Detailed academic record expected', 'CEFR language levels required'], paperSize: 'A4', colorAccent: '#000000' },
  France: { code: 'FR', flag: '🇫🇷', pages: '1–2', photo: true, personalDetails: true, includeFields: ['dob', 'nationality', 'marital'], excludeFields: [], style: 'comprehensive', font: 'Arial', sections: ['Personal Info', 'Objective', 'Experience', 'Education', 'Skills', 'Languages', 'Interests'], tips: ['Photo common (optional legally)', 'CV must be 1–2 pages', 'Include interests/hobbies', 'CEFR language levels', 'Short personal statement'], paperSize: 'A4', colorAccent: '#002395' },
  'New Zealand': { code: 'NZ', flag: '🇳🇿', pages: '1–2', photo: false, personalDetails: false, includeFields: [], excludeFields: ['dob', 'nationality', 'marital'], style: 'achievement-focused', font: 'Calibri', sections: ['Summary', 'Experience', 'Education', 'Skills'], tips: ['Similar to Australia', 'Mention visa/citizenship status', "References 'available on request'", 'Cultural fit is valued'], paperSize: 'A4', colorAccent: '#00247D' },
  Poland: { code: 'PL', flag: '🇵🇱', pages: '1–2', photo: true, personalDetails: true, includeFields: ['dob', 'nationality'], excludeFields: [], style: 'EU-standard', font: 'Arial', sections: ['Personal Data', 'Objective', 'Experience', 'Education', 'Skills', 'Languages'], tips: ['Photo optional but common', 'GDPR consent clause at bottom required', 'EU CV format preferred', 'Polish and English versions recommended'], paperSize: 'A4', colorAccent: '#DC143C' },
  Turkey: { code: 'TR', flag: '🇹🇷', pages: '1–2', photo: true, personalDetails: true, includeFields: ['dob', 'nationality', 'marital'], excludeFields: [], style: 'comprehensive', font: 'Arial', sections: ['Personal Info', 'Objective', 'Experience', 'Education', 'Skills', 'Languages', 'References'], tips: ['Photo expected', 'Include military status for men', 'References listed directly', 'Turkish and English versions'], paperSize: 'A4', colorAccent: '#E30A17' },
  Portugal: { code: 'PT', flag: '🇵🇹', pages: '1–2', photo: true, personalDetails: true, includeFields: ['dob', 'nationality'], excludeFields: [], style: 'EU-standard', font: 'Arial', sections: ['Personal Info', 'Profile', 'Experience', 'Education', 'Skills', 'Languages'], tips: ['Europass format widely accepted', 'NIF (tax number) optional', 'CEFR levels required', 'B1 Portuguese helpful'], paperSize: 'A4', colorAccent: '#006600' },
  Japan: { code: 'JP', flag: '🇯🇵', pages: '1–2', photo: true, personalDetails: true, includeFields: ['dob', 'nationality', 'marital', 'photo'], excludeFields: [], style: 'rirekisho', font: 'Arial', sections: ['Personal Info', 'Education', 'Work History', 'Skills', 'Qualifications', 'Self PR'], tips: ['Official Rirekisho format used', 'Passport photo top-right required', 'Hand-written versions still respected', 'Self PR (jiko PR) section critical', 'Japanese business card conventions apply'], paperSize: 'A4', colorAccent: '#BC002D' },
});

export const SUPPORTED_COUNTRIES = Object.keys(COUNTRY_CONFIGS);

export function getCountryConfig(country: string): CountryConfig | undefined {
  return COUNTRY_CONFIGS[country];
}
