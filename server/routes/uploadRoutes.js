import { Router } from 'express';
import { uploadSingle, uploadMultiple } from '../controllers/uploadController.js';
import { protect } from '../middleware/auth.js';
import { uploadMedia } from '../middleware/upload.js';

const router = Router();
router.use(protect);

router.post('/single', uploadMedia.single('file'), uploadSingle);
router.post('/multiple', uploadMedia.array('files', 12), uploadMultiple);

export default router;
