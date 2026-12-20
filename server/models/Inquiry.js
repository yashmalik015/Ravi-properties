import mongoose from 'mongoose';

export const INQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Follow-up',
  'Site Visit Scheduled',
  'Interested',
  'Closed',
  'Rejected',
];

const inquiryNoteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const inquirySchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    type: { type: String, enum: ['property', 'general'], default: 'property' },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: INQUIRY_STATUSES, default: 'New', index: true },
    followUpDate: { type: Date },
    internalNotes: { type: [inquiryNoteSchema], default: [] },
    source: { type: String, enum: ['web', 'whatsapp', 'phone', 'visit'], default: 'web' },
  },
  { timestamps: true }
);

inquirySchema.index({ email: 1, property: 1, createdAt: -1 });

export const Inquiry = mongoose.model('Inquiry', inquirySchema);
