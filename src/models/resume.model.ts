import { Schema, model, type Document, type Types } from 'mongoose';
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  PersonalInfo,
} from '../types';

export interface IResume extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  country: string;
  templateId?: Types.ObjectId;
  personalInfo: PersonalInfo;
  summary?: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  languages: LanguageItem[];
  certifications: CertificationItem[];
  atsScore: number;
  createdAt: Date;
  updatedAt: Date;
}

// Sub-schemas (declared without _id where they are plain value objects).
const experienceSchema = new Schema<ExperienceItem>(
  {
    role: { type: String, required: true },
    company: { type: String, required: true },
    location: String,
    startDate: String,
    endDate: String,
    current: { type: Boolean, default: false },
    bullets: { type: [String], default: [] },
  },
  { _id: false },
);

const educationSchema = new Schema<EducationItem>(
  {
    degree: { type: String, required: true },
    institution: { type: String, required: true },
    year: String,
    grade: String,
  },
  { _id: false },
);

const languageSchema = new Schema<LanguageItem>(
  { name: { type: String, required: true }, level: String },
  { _id: false },
);

const certificationSchema = new Schema<CertificationItem>(
  { name: { type: String, required: true }, issuer: String, year: String },
  { _id: false },
);

const personalInfoSchema = new Schema<PersonalInfo>(
  {
    fullName: { type: String, required: true },
    jobTitle: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    linkedin: String,
    location: String,
    photoUrl: String,
    dob: String,
    nationality: String,
    maritalStatus: String,
    visaStatus: String,
  },
  { _id: false },
);

const resumeSchema = new Schema<IResume>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, default: 'Untitled Resume' },
    country: { type: String, required: true },
    templateId: { type: Schema.Types.ObjectId, ref: 'Template' },
    personalInfo: { type: personalInfoSchema, required: true },
    summary: String,
    experience: { type: [experienceSchema], default: [] },
    education: { type: [educationSchema], default: [] },
    skills: { type: [String], default: [] },
    languages: { type: [languageSchema], default: [] },
    certifications: { type: [certificationSchema], default: [] },
    atsScore: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true },
);

// Compound index: dashboards list a user's resumes newest-first. This is the hot path.
resumeSchema.index({ userId: 1, updatedAt: -1 });

export const ResumeModel = model<IResume>('Resume', resumeSchema);
