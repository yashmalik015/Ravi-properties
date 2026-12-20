import { Notification } from '../models/Notification.js';
import { asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const getMyNotifications = asyncHandler(async (req, res) => {
  const [items, unreadCount] = await Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50).lean(),
    Notification.countDocuments({ user: req.user._id, isRead: false }),
  ]);
  sendSuccess(res, items, 'Notifications fetched', 200, { unreadCount });
});

export const markAsRead = asyncHandler(async (req, res) => {
  await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { isRead: true });
  sendSuccess(res, null, 'Notification marked as read');
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  sendSuccess(res, null, 'All notifications marked as read');
});
