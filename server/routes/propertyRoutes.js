import { Router } from 'express';
import {
  listProperties,
  getFeaturedProperties,
  getMyProperties,
  getPropertyBySlug,
  createProperty,
  updateProperty,
  deleteProperty,
  getPropertyFacets,
} from '../controllers/propertyController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', listProperties);
router.get('/featured', getFeaturedProperties);
router.get('/facets', getPropertyFacets);
router.get('/my', protect, authorize('owner', 'agent', 'admin'), getMyProperties);
router.get('/:slug', optionalAuth, getPropertyBySlug);
router.post('/', protect, authorize('owner', 'agent', 'admin'), createProperty);
router.put('/:id', protect, authorize('owner', 'agent', 'admin'), updateProperty);
router.delete('/:id', protect, authorize('owner', 'agent', 'admin'), deleteProperty);

export default router;
