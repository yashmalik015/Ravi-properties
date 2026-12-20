import { Router } from 'express';
import { getPublicSettings, getPublicTestimonials, getPublicLocations } from '../controllers/cmsController.js';
import { listPublicAgents } from '../controllers/agentController.js';

const router = Router();

router.get('/settings', getPublicSettings);
router.get('/testimonials', getPublicTestimonials);
router.get('/locations', getPublicLocations);
router.get('/agents', listPublicAgents);

export default router;
