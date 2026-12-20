import mongoose from 'mongoose';

export const VISIT_STATUSES = [
  'Pending',
  'Confirmed',
  'Rescheduled',
  'Completed',
  'Cancelled',
  'Rejected',
];

const siteVisitSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    visitorName: { type: String, required: true, trim: true },
    visitorEmail: { type: String, required: true, lowercase: true, trim: true },
    visitorPhone: { type: String, required: true, trim: true },
    preferredDate: { type: Date, required: true, index: true },
    preferredTime: { type: String, required: true, trim: true },
    notes: { type: String, trim: true, default: '' },
    adminNotes: { type: String, trim: true, default: '' },
    status: { type: String, enum: VISIT_STATUSES, default: 'Pending', index: true },
  },
  { timestamps: true }
);

export const SiteVisit = mongoose.model('SiteVisit', siteVisitSchema);
