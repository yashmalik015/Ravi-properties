import { Property } from '../models/Property.js';
import { User, USER_ROLES } from '../models/User.js';
import { Inquiry } from '../models/Inquiry.js';
import { SiteVisit } from '../models/SiteVisit.js';
import { Testimonial } from '../models/Testimonial.js';
import { Location } from '../models/Location.js';
import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ApiError, asyncHandler, escapeRegex, sendSuccess } from '../utils/apiResponse.js';
import { createNotification, logActivity } from '../utils/audit.js';
import { isCloudinaryConfigured, isSmtpConfigured } from '../config/env.js';

// ---- DASHBOARD OVERVIEW ----
export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalProperties,
    publishedProperties,
    pendingProperties,
    saleProperties,
    rentProperties,
    totalUsers,
    totalAgents,
    totalOwners,
    totalInquiries,
    newInquiries,
    scheduledVisits,
    categoryDist,
    listingMonthly,
    inquiryMonthly,
    userMonthly,
    recentActivities,
  ] = await Promise.all([
    Property.countDocuments(),
    Property.countDocuments({ listingStatus: { $in: ['published', 'approved'] } }),
    Property.countDocuments({ listingStatus: { $in: ['pending', 'submitted'] } }),
    Property.countDocuments({ listingType: 'sale' }),
    Property.countDocuments({ listingType: 'rent' }),
    User.countDocuments(),
    User.countDocuments({ role: 'agent' }),
    User.countDocuments({ role: 'owner' }),
    Inquiry.countDocuments(),
    Inquiry.countDocuments({ status: 'New' }),
    SiteVisit.countDocuments({ status: { $in: ['Pending', 'Confirmed', 'Rescheduled'] } }),
    Property.aggregate([
      { $group: { _id: '$propertyCategory', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Property.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    Inquiry.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    User.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    ActivityLog.find().sort({ createdAt: -1 }).limit(10).lean(),
  ]);

  sendSuccess(res, {
    stats: {
      totalProperties,
      publishedProperties,
      pendingProperties,
      saleProperties,
      rentProperties,
      totalUsers,
      totalAgents,
      totalOwners,
      totalInquiries,
      newInquiries,
      scheduledVisits,
    },
    charts: {
      buyVsRent: [
        { name: 'For Sale', value: saleProperties },
        { name: 'For Rent', value: rentProperties },
      ],
      categories: categoryDist.map((c) => ({ name: c._id, count: c.count })),
      listingsOverTime: listingMonthly.map((m) => ({ month: m._id, count: m.count })),
      inquiryTrends: inquiryMonthly.map((m) => ({ month: m._id, count: m.count })),
      userRegistrations: userMonthly.map((m) => ({ month: m._id, count: m.count })),
    },
    recentActivities,
  });
});

// ---- PROPERTY MANAGEMENT ----
export const adminListProperties = asyncHandler(async (req, res) => {
  const { q, status, listingType, category, verified, featured, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.listingStatus = status;
  if (listingType) filter.listingType = listingType;
  if (category) filter.propertyCategory = category;
  if (verified === 'true') filter.verificationStatus = 'verified';
  if (featured === 'true') filter.featured = true;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: rx }, { city: rx }, { locality: rx }, { propertyCode: rx }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));

  const [items, total] = await Promise.all([
    Property.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('owner', 'name email phone role')
      .populate('assignedAgent', 'name email phone')
      .lean(),
    Property.countDocuments(filter),
  ]);

  sendSuccess(res, items, 'Admin properties fetched', 200, {
    total,
    page: pageNum,
    limit: limitNum,
    pages: Math.ceil(total / limitNum) || 1,
  });
});

export const approveProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) throw new ApiError(404, 'Property not found.');

  property.listingStatus = 'published';
  property.rejectionReason = '';
  property.publishedAt = property.publishedAt || new Date();
  if (req.body.verify) property.verificationStatus = 'verified';
  if (req.body.feature !== undefined) property.featured = Boolean(req.body.feature);
  await property.save();

  await createNotification({
    userId: property.owner,
    type: 'property_approved',
    title: 'Property Approved & Published',
    message: `Your listing "${property.title}" is now live on Ravi Properties.`,
    link: `/properties/${property.slug}`,
  });

  await logActivity({
    req,
    action: 'PROPERTY_APPROVED',
    entityType: 'Property',
    entityId: property._id,
    details: property.title,
  });

  sendSuccess(res, property, 'Property approved and published.');
});

export const rejectProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) throw new ApiError(404, 'Property not found.');

  const reason = (req.body.reason || 'Listing needs corrections before publishing.').trim();
  property.listingStatus = 'rejected';
  property.rejectionReason = reason;
  await property.save();

  await createNotification({
    userId: property.owner,
    type: 'property_rejected',
    title: 'Property Needs Corrections',
    message: `"${property.title}" was rejected: ${reason}`,
    link: '/owner?tab=listings',
  });

  await logActivity({
    req,
    action: 'PROPERTY_REJECTED',
    entityType: 'Property',
    entityId: property._id,
    details: `${property.title} — ${reason}`,
  });

  sendSuccess(res, property, 'Property rejected with feedback.');
});

export const patchPropertyFlags = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) throw new ApiError(404, 'Property not found.');

  const { featured, verificationStatus, listingStatus, assignedAgent, adminNotes } = req.body;
  if (featured !== undefined) property.featured = Boolean(featured);
  if (verificationStatus) property.verificationStatus = verificationStatus;
  if (listingStatus) {
    property.listingStatus = listingStatus;
    if (listingStatus === 'published' && !property.publishedAt) property.publishedAt = new Date();
  }
  if (assignedAgent !== undefined) property.assignedAgent = assignedAgent || null;
  if (adminNotes !== undefined) property.adminNotes = adminNotes;

  await property.save();

  await logActivity({
    req,
    action: 'PROPERTY_FLAGS_UPDATED',
    entityType: 'Property',
    entityId: property._id,
    details: JSON.stringify({ featured, verificationStatus, listingStatus }),
  });

  sendSuccess(res, property, 'Property updated.');
});

export const bulkPropertyAction = asyncHandler(async (req, res) => {
  const { ids = [], action } = req.body;
  if (!Array.isArray(ids) || !ids.length) throw new ApiError(400, 'No properties selected.');

  let update = null;
  if (action === 'approve') update = { listingStatus: 'published', publishedAt: new Date(), rejectionReason: '' };
  else if (action === 'unpublish') update = { listingStatus: 'draft' };
  else if (action === 'archive') update = { listingStatus: 'archived' };
  else if (action === 'verify') update = { verificationStatus: 'verified' };
  else if (action === 'feature') update = { featured: true };
  else if (action === 'unfeature') update = { featured: false };
  else if (action === 'delete') {
    await Property.deleteMany({ _id: { $in: ids } });
    await logActivity({ req, action: 'PROPERTY_BULK_DELETE', entityType: 'Property', details: `${ids.length} properties` });
    return sendSuccess(res, null, `${ids.length} properties deleted.`);
  } else {
    throw new ApiError(400, 'Invalid bulk action.');
  }

  await Property.updateMany({ _id: { $in: ids } }, { $set: update });
  await logActivity({ req, action: `PROPERTY_BULK_${action.toUpperCase()}`, entityType: 'Property', details: `${ids.length} properties` });
  sendSuccess(res, null, `Updated ${ids.length} properties.`);
});

// ---- USER MANAGEMENT ----
export const adminListUsers = asyncHandler(async (req, res) => {
  const { q, role, isActive } = req.query;
  const filter = {};
  if (role && USER_ROLES.includes(role)) filter.role = role;
  if (isActive === 'true') filter.isActive = true;
  if (isActive === 'false') filter.isActive = false;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { city: rx }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();
  const [propCounts, inqCounts] = await Promise.all([
    Property.aggregate([{ $group: { _id: '$owner', count: { $sum: 1 } } }]),
    Inquiry.aggregate([{ $group: { _id: '$user', count: { $sum: 1 } } }]),
  ]);
  const propMap = Object.fromEntries(propCounts.map((p) => [String(p._id), p.count]));
  const inqMap = Object.fromEntries(inqCounts.filter((i) => i._id).map((i) => [String(i._id), i.count]));

  const enriched = users.map((u) => ({
    ...u,
    propertiesCount: propMap[String(u._id)] || 0,
    inquiriesCount: inqMap[String(u._id)] || 0,
  }));

  sendSuccess(res, enriched);
});

export const adminUpdateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');

  const { name, phone, role, isActive, isVerified, companyName, city, state } = req.body;

  // Prevent removing or deactivating the last active administrator
  if (user.role === 'admin') {
    const removingAdminRole = role && role !== 'admin';
    const deactivatingAdmin = isActive === false;
    if (removingAdminRole || deactivatingAdmin) {
      const otherActiveAdmins = await User.countDocuments({
        _id: { $ne: user._id },
        role: 'admin',
        isActive: true,
      });
      if (otherActiveAdmins === 0) {
        throw new ApiError(400, 'Cannot deactivate or demote the last active administrator account.');
      }
    }
  }

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (role && USER_ROLES.includes(role)) user.role = role;
  if (isActive !== undefined) user.isActive = Boolean(isActive);
  if (isVerified !== undefined) user.isVerified = Boolean(isVerified);
  if (companyName !== undefined) user.companyName = companyName;
  if (city !== undefined) user.city = city;
  if (state !== undefined) user.state = state;

  await user.save();

  await logActivity({
    req,
    action: 'USER_UPDATED_BY_ADMIN',
    entityType: 'User',
    entityId: user._id,
    details: `${user.email} (role: ${user.role}, active: ${user.isActive})`,
  });

  sendSuccess(res, user.toSafeJSON(), 'User updated.');
});

// ---- INQUIRIES & SITE VISITS ----
export const adminListInquiries = asyncHandler(async (req, res) => {
  const { status, q } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { message: rx }];
  }

  const items = await Inquiry.find(filter)
    .sort({ createdAt: -1 })
    .populate('property', 'title slug city locality price listingType propertyCode')
    .populate('assignedAgent', 'name email phone')
    .populate('owner', 'name email')
    .lean();

  sendSuccess(res, items);
});

export const adminListSiteVisits = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const items = await SiteVisit.find(filter)
    .sort({ preferredDate: -1 })
    .populate('property', 'title slug city locality address propertyCode')
    .populate('assignedAgent', 'name email phone')
    .lean();

  sendSuccess(res, items);
});

// ---- CMS: SETTINGS, TESTIMONIALS, LOCATIONS ----
export const adminUpdateSettings = asyncHandler(async (req, res) => {
  let settings = await WebsiteSettings.findOne();
  if (!settings) settings = new WebsiteSettings();
  Object.assign(settings, req.body);
  await settings.save();

  await logActivity({
    req,
    action: 'SETTINGS_UPDATED',
    entityType: 'WebsiteSettings',
    entityId: settings._id,
  });

  sendSuccess(res, settings, 'Website settings saved.');
});

export const adminListTestimonials = asyncHandler(async (_req, res) => {
  const items = await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean();
  sendSuccess(res, items);
});

export const adminCreateTestimonial = asyncHandler(async (req, res) => {
  const item = await Testimonial.create(req.body);
  sendSuccess(res, item, 'Testimonial created.', 201);
});

export const adminUpdateTestimonial = asyncHandler(async (req, res) => {
  const item = await Testimonial.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!item) throw new ApiError(404, 'Testimonial not found.');
  sendSuccess(res, item, 'Testimonial updated.');
});

export const adminDeleteTestimonial = asyncHandler(async (req, res) => {
  await Testimonial.findByIdAndDelete(req.params.id);
  sendSuccess(res, null, 'Testimonial deleted.');
});

export const adminListLocations = asyncHandler(async (_req, res) => {
  const items = await Location.find().sort({ order: 1, createdAt: -1 }).lean();
  sendSuccess(res, items);
});

export const adminCreateLocation = asyncHandler(async (req, res) => {
  const item = await Location.create(req.body);
  sendSuccess(res, item, 'Location created.', 201);
});

export const adminUpdateLocation = asyncHandler(async (req, res) => {
  const item = await Location.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!item) throw new ApiError(404, 'Location not found.');
  sendSuccess(res, item, 'Location updated.');
});

export const adminDeleteLocation = asyncHandler(async (req, res) => {
  await Location.findByIdAndDelete(req.params.id);
  sendSuccess(res, null, 'Location deleted.');
});

export const adminListLogs = asyncHandler(async (_req, res) => {
  const items = await ActivityLog.find().sort({ createdAt: -1 }).limit(100).lean();
  sendSuccess(res, items);
});

export const adminGetSystemStatus = asyncHandler(async (_req, res) => {
  sendSuccess(res, {
    cloudinaryConfigured: isCloudinaryConfigured(),
    smtpConfigured: isSmtpConfigured(),
    mapsConfigured: Boolean(process.env.GOOGLE_MAPS_API_KEY || process.env.MAPBOX_TOKEN),
    databaseConnected: true,
    nodeEnv: process.env.NODE_ENV || 'development',
  });
});
