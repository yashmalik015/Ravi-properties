import { SiteVisit, VISIT_STATUSES } from '../models/SiteVisit.js';
import { Property } from '../models/Property.js';
import { User } from '../models/User.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { createNotification, logActivity } from '../utils/audit.js';

export const createSiteVisit = asyncHandler(async (req, res) => {
  const { propertyId, visitorName, visitorEmail, visitorPhone, preferredDate, preferredTime, notes = '' } = req.body;

  if (!propertyId || !visitorName || !visitorEmail || !visitorPhone || !preferredDate || !preferredTime) {
    throw new ApiError(400, 'Property, contact details, preferred date, and time are required.');
  }

  const property = await Property.findById(propertyId);
  if (!property) throw new ApiError(404, 'Property not found.');

  const visit = await SiteVisit.create({
    property: property._id,
    user: req.user?._id,
    owner: property.owner,
    assignedAgent: property.assignedAgent,
    visitorName: visitorName.trim(),
    visitorEmail: visitorEmail.toLowerCase().trim(),
    visitorPhone: visitorPhone.trim(),
    preferredDate: new Date(preferredDate),
    preferredTime: preferredTime.trim(),
    notes: notes.trim(),
    status: 'Pending',
  });

  if (property.owner) {
    await createNotification({
      userId: property.owner,
      type: 'visit_request',
      title: 'New Site Visit Request',
      message: `${visit.visitorName} requested a visit to "${property.title}" on ${preferredDate} at ${preferredTime}.`,
      link: '/owner?tab=visits',
    });
  }

  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  await Promise.all(
    admins.map((a) =>
      createNotification({
        userId: a._id,
        type: 'visit_request',
        title: 'New Site Visit Request',
        message: `${visit.visitorName} requested a visit to "${property.title}".`,
        link: '/admin?tab=visits',
      })
    )
  );

  sendSuccess(res, visit, 'Site visit requested successfully. We will confirm shortly.', 201);
});

export const getMySiteVisits = asyncHandler(async (req, res) => {
  const items = await SiteVisit.find({ user: req.user._id })
    .sort({ preferredDate: -1 })
    .populate('property', 'title slug images city locality address listingType price')
    .populate('assignedAgent', 'name phone email')
    .lean();

  sendSuccess(res, items);
});

export const getReceivedSiteVisits = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === 'admin'
      ? {}
      : { $or: [{ owner: req.user._id }, { assignedAgent: req.user._id }] };

  const items = await SiteVisit.find(filter)
    .sort({ preferredDate: 1 })
    .populate('property', 'title slug images city locality address listingType price')
    .populate('assignedAgent', 'name phone email')
    .lean();

  sendSuccess(res, items);
});

export const updateSiteVisit = asyncHandler(async (req, res) => {
  const visit = await SiteVisit.findById(req.params.id).populate('property', 'title');
  if (!visit) throw new ApiError(404, 'Site visit not found.');

  const isAdmin = req.user.role === 'admin';
  const isVisitor = visit.user && visit.user.equals(req.user._id);
  const isOwner = visit.owner && visit.owner.equals(req.user._id);
  const isAgent = visit.assignedAgent && visit.assignedAgent.equals(req.user._id);

  if (!isAdmin && !isVisitor && !isOwner && !isAgent) {
    throw new ApiError(403, 'Not authorized to update this site visit.');
  }

  if (isVisitor && !isAdmin && !isOwner && !isAgent) {
    if (req.body.status === 'Cancelled') visit.status = 'Cancelled';
    if (req.body.preferredDate) {
      visit.preferredDate = new Date(req.body.preferredDate);
      visit.status = 'Rescheduled';
    }
    if (req.body.preferredTime) visit.preferredTime = req.body.preferredTime;
    if (req.body.notes !== undefined) visit.notes = req.body.notes;
  } else {
    if (req.body.status && VISIT_STATUSES.includes(req.body.status)) visit.status = req.body.status;
    if (req.body.preferredDate) visit.preferredDate = new Date(req.body.preferredDate);
    if (req.body.preferredTime) visit.preferredTime = req.body.preferredTime;
    if (req.body.adminNotes !== undefined) visit.adminNotes = req.body.adminNotes;
    if (isAdmin && req.body.assignedAgent !== undefined) {
      visit.assignedAgent = req.body.assignedAgent || null;
    }
  }

  await visit.save();

  if (visit.user && !visit.user.equals(req.user._id)) {
    await createNotification({
      userId: visit.user,
      type: 'visit_update',
      title: `Site Visit ${visit.status}`,
      message: `Your visit for "${visit.property?.title || 'property'}" is now ${visit.status}.`,
      link: '/dashboard?tab=visits',
    });
  }

  await logActivity({
    req,
    action: 'SITE_VISIT_UPDATED',
    entityType: 'SiteVisit',
    entityId: visit._id,
    details: `Status: ${visit.status}`,
  });

  sendSuccess(res, visit, 'Site visit updated');
});
