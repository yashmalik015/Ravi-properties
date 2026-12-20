import { Readable } from 'stream';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { saveBufferLocally } from '../middleware/upload.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

const uploadToCloudinary = (buffer, resourceType = 'auto', folderSuffix = 'properties') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${env.cloudinary.folder}/${folderSuffix}`,
        resource_type: resourceType,
      },
      (err, result) => {
        if (err) return reject(err);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    Readable.from(buffer).pipe(stream);
  });

const processFile = async (file, folder = 'properties') => {
  const isVideo = file.mimetype.startsWith('video/');
  if (isCloudinaryConfigured()) {
    return uploadToCloudinary(file.buffer, isVideo ? 'video' : 'image', folder);
  }
  if (env.isProd || env.isVercel) {
    throw new ApiError(
      503,
      'Media storage (Cloudinary) is not configured on the server yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Vercel.'
    );
  }
  return saveBufferLocally(file.buffer, file.originalname, folder);
};

export const uploadSingle = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No file uploaded.');
  const folder = req.body.folder || 'general';
  const result = await processFile(req.file, folder);
  sendSuccess(res, result, 'File uploaded successfully', 201);
});

export const uploadMultiple = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (!files.length) throw new ApiError(400, 'No files uploaded.');
  const folder = req.body.folder || 'properties';
  const results = await Promise.all(files.map((f) => processFile(f, folder)));
  sendSuccess(res, results, `${results.length} file(s) uploaded successfully`, 201);
});
