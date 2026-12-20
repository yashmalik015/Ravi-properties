import { Inquiry, INQUIRY_STATUSES } from '../models/Inquiry.js';
import { Property } from '../models/Property.js';
import { User } from '../models/User.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { createNotification, logActivity } from '../utils/audit.js';
import { sendEmail } from '../utils/mailer.js';

export const createInquiry = asyncHandler(async (req, res) => {
  const { propertyId, name, email, phone, message, source = 'web', type } = req.body;

  if (!name || !email || !phone || !message) {
    throw new ApiError(400, 'Name, email, phone, and message are required.');
  }

  let property = null;
  if (propertyId) {
    property = await Property.findById(propertyId);
    if (!property) throw new ApiError(404, 'Property not found.');
  }

  // Duplicate submission guard (same email + property within 2 minutes)
  const twoMinsAgo = new Date(Date.now() - 2 * 60 * 1000);
  const dup = await Inquiry.findOne({
    email: email.toLowerCase().trim(),
    property: property?._id || null,
    createdAt: { $gte: twoMinsAgo },
  });
  if (dup) {
    throw new ApiError(429, 'You already submitted an inquiry for this property just now.');
  }

  const inquiry = await Inquiry.create({
    property: property?._id,
    user: req.user?._id,
    owner: property?.owner,
    assignedAgent: property?.assignedAgent,
    type: type || (property ? 'property' : 'general'),
    name: name.trim(),
    email: email.toLowerCase().trim(),
    phone: phone.trim(),
    message: message.trim(),
    source,
    status: 'New',
  });

  if (property) {
    await Property.updateOne({ _id: property._id }, { $inc: { inquiriesCount: 1 } });

    if (property.owner) {
      await createNotification({
        userId: property.owner,
        type: 'inquiry_new',
        title: 'New Property Inquiry',
        message: `${inquiry.name} inquired about "${property.title}".`,
        link: '/owner?tab=inquiries',
      });
    }
    if (property.assignedAgent && !property.assignedAgent.equals(property.owner)) {
      await createNotification({
        userId: property.assignedAgent,
        type: 'inquiry_new',
        title: 'New Assigned Lead',
        message: `${inquiry.name} inquired about "${property.title}".`,
        link: '/owner?tab=inquiries',
      });
    }
  }

  const admins = await User.find({ role: 'admin', isActive: true }).select('_id email');
  await Promise.all(
    admins.map((a) =>
      createNotification({
        userId: a._id,
        type: 'inquiry_new',
        title: property ? 'New Listing Inquiry' : 'New Contact Inquiry',
        message: `${inquiry.name} (${inquiry.phone}) sent a message.`,
        link: '/admin?tab=inquiries',
      })
    )
  );

  if (admins[0]?.email) {
    sendEmail({
      to: admins[0].email,
      subject: `New Inquiry: ${property ? property.title : 'General Contact'}`,
      html: `<p><strong>From:</strong> ${inquiry.name} (${inquiry.email}, ${inquiry.phone})</p><p>${inquiry.message}</p>`,
    }).catch(() => {});
  }

  sendSuccess(res, inquiry, 'Inquiry submitted successfully. Our advisor will reach out soon.', 201);
});

export const getMyInquiries = asyncHandler(async (req, res) => {
  const items = await Inquiry.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate('property', 'title slug images city locality price listingType propertyCode')
    .populate('assignedAgent', 'name phone email')
    .lean();

  sendSuccess(res, items);
});

export const getReceivedInquiries = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter =
    req.user.role === 'admin'
      ? {}
      : { $or: [{ owner: req.user._id }, { assignedAgent: req.user._id }] };
  if (status) filter.status = status;

  const items = await Inquiry.find(filter)
    .sort({ createdAt: -1 })
    .populate('property', 'title slug images city locality price listingType propertyCode')
    .populate('assignedAgent', 'name phone email')
    .lean();

  sendSuccess(res, items);
});

export const updateInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) throw new ApiError(404, 'Inquiry not found.');

  const isAdmin = req.user.role === 'admin';
  const isOwner = inquiry.owner && inquiry.owner.equals(req.user._id);
  const isAgent = inquiry.assignedAgent && inquiry.assignedAgent.equals(req.user._id);

  if (!isAdmin && !isOwner && !isAgent) {
    throw new ApiError(403, 'Not authorized to update this inquiry.');
  }

  const prevStatus = inquiry.status;
  if (req.body.status && INQUIRY_STATUSES.includes(req.body.status)) {
    inquiry.status = req.body.status;
  }
  if (req.body.followUpDate !== undefined) {
    inquiry.followUpDate = req.body.followUpDate || null;
  }
  if (isAdmin && req.body.assignedAgent !== undefined) {
    inquiry.assignedAgent = req.body.assignedAgent || null;
  }
  if (req.body.note) {
    inquiry.internalNotes.push({
      text: String(req.body.note).trim(),
      addedBy: req.user._id,
      addedAt: new Date(),
    });
  }

  await inquiry.save();

  if (inquiry.user && req.body.status && req.body.status !== prevStatus) {
    await createNotification({
      userId: inquiry.user,
      type: 'inquiry_status',
      title: 'Inquiry Status Updated',
      message: `Your inquiry status changed from "${prevStatus}" to "${inquiry.status}".`,
      link: '/dashboard?tab=inquiries',
    });
  }

  await logActivity({
    req,
    action: 'INQUIRY_UPDATED',
    entityType: 'Inquiry',
    entityId: inquiry._id,
    details: `Status: ${inquiry.status}`,
  });

  const populated = await Inquiry.findById(inquiry._id)
    .populate('property', 'title slug images city locality price listingType')
    .populate('assignedAgent', 'name phone email');

  sendSuccess(res, populated, 'Inquiry updated');
});
