import { Router } from 'express';
import { createInquiry, getMyInquiries, getReceivedInquiries, updateInquiry } from '../controllers/inquiryController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';
import { inquiryLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/', inquiryLimiter, optionalAuth, createInquiry);
router.get('/my', protect, getMyInquiries);
router.get('/received', protect, authorize('owner', 'agent', 'admin'), getReceivedInquiries);
router.put('/:id', protect, authorize('owner', 'agent', 'admin'), updateInquiry);

export default router;
