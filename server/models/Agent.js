import mongoose from 'mongoose';

const agentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    designation: { type: String, trim: true, default: 'Senior Property Advisor' },
    reraLicense: { type: String, trim: true, default: '' },
    experienceYears: { type: Number, min: 0, default: 0 },
    specializations: [{ type: String, trim: true }],
    serviceAreas: [{ type: String, trim: true }],
    languages: [{ type: String, trim: true }],
    dealsClosed: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    rating: { type: Number, min: 0, max: 5, default: 0 },
  },
  { timestamps: true }
);

export const Agent = mongoose.model('Agent', agentSchema);
