import mongoose from 'mongoose';
import { Property } from '../models/Property.js';
import { User } from '../models/User.js';
import { ApiError, asyncHandler, escapeRegex, sendSuccess } from '../utils/apiResponse.js';
import { uniqueSlug } from '../utils/slugify.js';
import { createNotification, logActivity } from '../utils/audit.js';

const PUBLIC_STATUSES = ['published', 'approved'];

const buildSort = (sort) => {
  switch (sort) {
    case 'price_asc':
      return { price: 1, createdAt: -1 };
    case 'price_desc':
      return { price: -1, createdAt: -1 };
    case 'area_desc':
      return { area: -1, createdAt: -1 };
    case 'popular':
      return { viewsCount: -1, createdAt: -1 };
    default:
      return { featured: -1, createdAt: -1 };
  }
};

export const listProperties = asyncHandler(async (req, res) => {
  const {
    q,
    listingType,
    category,
    city,
    locality,
    state,
    pinCode,
    minPrice,
    maxPrice,
    minArea,
    maxArea,
    bedrooms,
    bathrooms,
    furnishing,
    constructionStatus,
    verified,
    featured,
    amenities,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = { listingStatus: { $in: PUBLIC_STATUSES } };

  if (listingType && ['sale', 'rent'].includes(listingType)) filter.listingType = listingType;
  if (category) {
    const cats = String(category).split(',').map((c) => c.trim()).filter(Boolean);
    if (cats.length === 1) filter.propertyCategory = cats[0];
    else if (cats.length > 1) filter.propertyCategory = { $in: cats };
  }
  if (city) filter.city = new RegExp(escapeRegex(city), 'i');
  if (locality) filter.locality = new RegExp(escapeRegex(locality), 'i');
  if (state) filter.state = new RegExp(escapeRegex(state), 'i');
  if (pinCode) filter.pinCode = new RegExp(`^${escapeRegex(pinCode)}`, 'i');

  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [
      { title: rx },
      { locality: rx },
      { city: rx },
      { state: rx },
      { address: rx },
      { pinCode: rx },
      { propertyCategory: rx },
      { propertyCode: rx },
    ];
  }

  if (minPrice !== undefined && minPrice !== '') {
    filter.price = { ...(filter.price || {}), $gte: Number(minPrice) };
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    filter.price = { ...(filter.price || {}), $lte: Number(maxPrice) };
  }
  if (minArea !== undefined && minArea !== '') {
    filter.area = { ...(filter.area || {}), $gte: Number(minArea) };
  }
  if (maxArea !== undefined && maxArea !== '') {
    filter.area = { ...(filter.area || {}), $lte: Number(maxArea) };
  }

  if (bedrooms !== undefined && bedrooms !== '') {
    const b = Number(bedrooms);
    filter.bedrooms = b >= 4 ? { $gte: 4 } : b;
  }
  if (bathrooms !== undefined && bathrooms !== '') {
    const ba = Number(bathrooms);
    filter.bathrooms = { $gte: ba };
  }
  if (furnishing) filter.furnishingStatus = furnishing;
  if (constructionStatus) filter.constructionStatus = constructionStatus;
  if (verified === 'true') filter.verificationStatus = 'verified';
  if (featured === 'true') filter.featured = true;
  if (amenities) {
    const list = String(amenities).split(',').map((a) => a.trim()).filter(Boolean);
    if (list.length) filter.amenities = { $all: list };
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(48, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Property.find(filter)
      .sort(buildSort(sort))
      .skip(skip)
      .limit(limitNum)
      .populate('owner', 'name phone email avatar role companyName')
      .populate('assignedAgent', 'name phone email avatar role companyName')
      .lean(),
    Property.countDocuments(filter),
  ]);

  sendSuccess(res, items, 'Properties fetched', 200, {
    total,
    page: pageNum,
    limit: limitNum,
    pages: Math.ceil(total / limitNum) || 1,
  });
});

export const getFeaturedProperties = asyncHandler(async (_req, res) => {
  const [featured, recent, forSale, forRent] = await Promise.all([
    Property.find({ listingStatus: { $in: PUBLIC_STATUSES }, featured: true })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('owner', 'name role companyName')
      .lean(),
    Property.find({ listingStatus: { $in: PUBLIC_STATUSES } })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('owner', 'name role companyName')
      .lean(),
    Property.find({ listingStatus: { $in: PUBLIC_STATUSES }, listingType: 'sale' })
      .sort({ featured: -1, createdAt: -1 })
      .limit(4)
      .populate('owner', 'name role companyName')
      .lean(),
    Property.find({ listingStatus: { $in: PUBLIC_STATUSES }, listingType: 'rent' })
      .sort({ featured: -1, createdAt: -1 })
      .limit(4)
      .populate('owner', 'name role companyName')
      .lean(),
  ]);

  sendSuccess(res, { featured, recent, forSale, forRent });
});

export const getMyProperties = asyncHandler(async (req, res) => {
  const { status, listingType, q } = req.query;
  const filter =
    req.user.role === 'admin'
      ? {}
      : { $or: [{ owner: req.user._id }, { assignedAgent: req.user._id }] };

  if (status) filter.listingStatus = status;
  if (listingType) filter.listingType = listingType;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$and = [
      ...(filter.$and || []),
      { $or: [{ title: rx }, { city: rx }, { locality: rx }, { propertyCode: rx }] },
    ];
  }

  const items = await Property.find(filter)
    .sort({ createdAt: -1 })
    .populate('assignedAgent', 'name email phone')
    .lean();

  sendSuccess(res, items);
});

export const getPropertyBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const query = mongoose.isValidObjectId(slug) ? { _id: slug } : { slug };

  const property = await Property.findOne(query)
    .populate('owner', 'name phone email avatar role companyName bio isVerified')
    .populate('assignedAgent', 'name phone email avatar role companyName bio isVerified');

  if (!property) {
    throw new ApiError(404, 'Property not found.');
  }

  const isPublic = PUBLIC_STATUSES.includes(property.listingStatus);
  const isOwnerOrAgent =
    req.user &&
    (property.owner?._id?.equals(req.user._id) ||
      property.assignedAgent?._id?.equals(req.user._id) ||
      req.user.role === 'admin');

  if (!isPublic && !isOwnerOrAgent) {
    throw new ApiError(404, 'Property is not currently available.');
  }

  // Increment view count asynchronously
  Property.updateOne({ _id: property._id }, { $inc: { viewsCount: 1 } }).catch(() => {});

  const similar = await Property.find({
    _id: { $ne: property._id },
    listingStatus: { $in: PUBLIC_STATUSES },
    listingType: property.listingType,
    $or: [{ city: property.city }, { propertyCategory: property.propertyCategory }],
  })
    .limit(3)
    .lean();

  sendSuccess(res, { property, similar });
});

export const createProperty = asyncHandler(async (req, res) => {
  const body = req.body;
  if (!body.title || !body.description || !body.listingType || !body.propertyCategory || body.price === undefined) {
    throw new ApiError(400, 'Title, description, listing type, category, and price are required.');
  }
  if (!body.locality || !body.city || !body.state) {
    throw new ApiError(400, 'Locality, city, and state are required.');
  }

  const isAdmin = req.user.role === 'admin';
  const requestedStatus = body.listingStatus;
  let listingStatus = 'pending';
  if (requestedStatus === 'draft') listingStatus = 'draft';
  else if (isAdmin && ['published', 'approved', 'pending', 'draft'].includes(requestedStatus)) {
    listingStatus = requestedStatus;
  }

  const property = await Property.create({
    ...body,
    slug: uniqueSlug(body.title),
    owner: isAdmin && body.owner ? body.owner : req.user._id,
    assignedAgent: isAdmin && body.assignedAgent ? body.assignedAgent : req.user.role === 'agent' ? req.user._id : undefined,
    listingStatus,
    verificationStatus: isAdmin && body.verificationStatus === 'verified' ? 'verified' : 'unverified',
    featured: isAdmin ? Boolean(body.featured) : false,
    publishedAt: listingStatus === 'published' ? new Date() : undefined,
  });

  if (listingStatus === 'pending') {
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    await Promise.all(
      admins.map((admin) =>
        createNotification({
          userId: admin._id,
          type: 'property_submitted',
          title: 'New Property Pending Approval',
          message: `"${property.title}" in ${property.city} was submitted by ${req.user.name}.`,
          link: '/admin?tab=properties',
        })
      )
    );
  }

  await logActivity({
    req,
    action: 'PROPERTY_CREATED',
    entityType: 'Property',
    entityId: property._id,
    details: `${property.title} (${listingStatus})`,
  });

  sendSuccess(res, property, 'Property created successfully', 201);
});

export const updateProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) throw new ApiError(404, 'Property not found.');

  const isAdmin = req.user.role === 'admin';
  const isOwner = property.owner.equals(req.user._id);
  const isAssignedAgent = property.assignedAgent && property.assignedAgent.equals(req.user._id);

  if (!isAdmin && !isOwner && !isAssignedAgent) {
    throw new ApiError(403, 'You can only edit your own listings.');
  }

  const restrictedFields = ['owner', 'verificationStatus', 'featured', 'publishedAt', 'viewsCount', 'inquiriesCount', 'wishlistCount'];
  const updates = { ...req.body };

  if (!isAdmin) {
    for (const f of restrictedFields) delete updates[f];
    if (updates.listingStatus && !['draft', 'submitted', 'pending', 'archived'].includes(updates.listingStatus)) {
      delete updates.listingStatus;
    }
    if (property.listingStatus === 'rejected' && updates.listingStatus !== 'draft') {
      updates.listingStatus = 'pending';
      updates.rejectionReason = '';
    }
  } else if (updates.listingStatus === 'published' && !property.publishedAt) {
    updates.publishedAt = new Date();
  }

  Object.assign(property, updates);
  await property.save();

  await logActivity({
    req,
    action: 'PROPERTY_UPDATED',
    entityType: 'Property',
    entityId: property._id,
    details: property.title,
  });

  sendSuccess(res, property, 'Property updated successfully');
});

export const deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) throw new ApiError(404, 'Property not found.');

  const isAdmin = req.user.role === 'admin';
  const isOwner = property.owner.equals(req.user._id);
  if (!isAdmin && !isOwner) {
    throw new ApiError(403, 'You do not have permission to delete this property.');
  }

  await property.deleteOne();
  await logActivity({
    req,
    action: 'PROPERTY_DELETED',
    entityType: 'Property',
    entityId: req.params.id,
    details: property.title,
  });

  sendSuccess(res, null, 'Property deleted successfully');
});

export const getPropertyFacets = asyncHandler(async (_req, res) => {
  const [cities, categories] = await Promise.all([
    Property.aggregate([
      { $match: { listingStatus: { $in: PUBLIC_STATUSES } } },
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ]),
    Property.aggregate([
      { $match: { listingStatus: { $in: PUBLIC_STATUSES } } },
      { $group: { _id: '$propertyCategory', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  sendSuccess(res, {
    cities: cities.map((c) => ({ name: c._id, count: c.count })),
    categories: categories.map((c) => ({ name: c._id, count: c.count })),
  });
});
