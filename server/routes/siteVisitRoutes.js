import { Router } from 'express';
import {
  createSiteVisit,
  getMySiteVisits,
  getReceivedSiteVisits,
  updateSiteVisit,
} from '../controllers/siteVisitController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';
import { inquiryLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/', inquiryLimiter, optionalAuth, createSiteVisit);
router.get('/my', protect, getMySiteVisits);
router.get('/received', protect, authorize('owner', 'agent', 'admin'), getReceivedSiteVisits);
router.put('/:id', protect, updateSiteVisit);

export default router;
