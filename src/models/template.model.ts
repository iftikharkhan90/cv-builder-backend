import { Schema, model, type Document, type Types } from 'mongoose';

export interface ITemplate extends Document {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  thumbnail: string;
  premium: boolean;
  countriesSupported: string[]; // empty array => all countries
  createdAt: Date;
  updatedAt: Date;
}

const templateSchema = new Schema<ITemplate>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    thumbnail: { type: String, required: true },
    premium: { type: Boolean, default: false, index: true },
    countriesSupported: { type: [String], default: [] },
  },
  { timestamps: true },
);

export const TemplateModel = model<ITemplate>('Template', templateSchema);
