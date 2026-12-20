import { Router } from 'express';
import {
  getDashboardStats,
  adminListProperties,
  approveProperty,
  rejectProperty,
  patchPropertyFlags,
  bulkPropertyAction,
  adminListUsers,
  adminUpdateUser,
  adminListInquiries,
  adminListSiteVisits,
  adminUpdateSettings,
  adminListTestimonials,
  adminCreateTestimonial,
  adminUpdateTestimonial,
  adminDeleteTestimonial,
  adminListLocations,
  adminCreateLocation,
  adminUpdateLocation,
  adminDeleteLocation,
  adminListLogs,
  adminGetSystemStatus,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);

router.get('/properties', adminListProperties);
router.patch('/properties/:id/approve', approveProperty);
router.patch('/properties/:id/reject', rejectProperty);
router.patch('/properties/:id', patchPropertyFlags);
router.post('/properties/bulk', bulkPropertyAction);

router.get('/users', adminListUsers);
router.put('/users/:id', adminUpdateUser);

router.get('/inquiries', adminListInquiries);
router.get('/site-visits', adminListSiteVisits);

router.put('/settings', adminUpdateSettings);

router.get('/testimonials', adminListTestimonials);
router.post('/testimonials', adminCreateTestimonial);
router.put('/testimonials/:id', adminUpdateTestimonial);
router.delete('/testimonials/:id', adminDeleteTestimonial);

router.get('/locations', adminListLocations);
router.post('/locations', adminCreateLocation);
router.put('/locations/:id', adminUpdateLocation);
router.delete('/locations/:id', adminDeleteLocation);

router.get('/logs', adminListLogs);
router.get('/system-status', adminGetSystemStatus);

export default router;
