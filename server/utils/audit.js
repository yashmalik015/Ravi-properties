import { ActivityLog } from '../models/ActivityLog.js';
import { Notification } from '../models/Notification.js';
import { logger } from './logger.js';

export const logActivity = async ({ req, user, action, entityType = '', entityId = '', details = '' }) => {
  try {
    const actor = user || req?.user;
    await ActivityLog.create({
      actor: actor?._id,
      actorEmail: actor?.email || '',
      actorRole: actor?.role || '',
      action,
      entityType,
      entityId: entityId ? String(entityId) : '',
      details,
      ipAddress: req?.ip || '',
    });
  } catch (err) {
    logger.warn('Failed to write activity log:', err.message);
  }
};

export const createNotification = async ({ userId, type = 'system', title, message, link = '' }) => {
  if (!userId) return null;
  try {
    return await Notification.create({ user: userId, type, title, message, link });
  } catch (err) {
    logger.warn('Failed to create notification:', err.message);
    return null;
  }
};
