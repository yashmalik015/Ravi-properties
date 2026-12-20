import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { Testimonial } from '../models/Testimonial.js';
import { Location } from '../models/Location.js';
import { Property } from '../models/Property.js';
import { asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const getPublicSettings = asyncHandler(async (_req, res) => {
  let settings = await WebsiteSettings.findOne().lean();
  if (!settings) {
    settings = await WebsiteSettings.create({});
  }
  sendSuccess(res, settings);
});

export const getPublicTestimonials = asyncHandler(async (_req, res) => {
  const items = await Testimonial.find({ isPublished: true }).sort({ order: 1, createdAt: -1 }).lean();
  sendSuccess(res, items);
});

export const getPublicLocations = asyncHandler(async (_req, res) => {
  const locations = await Location.find({ isPopular: true }).sort({ order: 1, createdAt: -1 }).lean();
  const counts = await Property.aggregate([
    { $match: { listingStatus: { $in: ['published', 'approved'] } } },
    { $group: { _id: { $toLower: '$city' }, count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));
  const enriched = locations.map((loc) => ({
    ...loc,
    propertyCount: countMap[(loc.city || '').toLowerCase()] || 0,
  }));
  sendSuccess(res, enriched);
});
