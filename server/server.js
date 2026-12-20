import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';

import { env, isCloudinaryConfigured } from './config/env.js';
import { connectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import { sanitizeMongoQuery } from './utils/apiResponse.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { UPLOADS_DIR } from './middleware/upload.js';
import { Property } from './models/Property.js';

import authRoutes from './routes/authRoutes.js';
import propertyRoutes from './routes/propertyRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import inquiryRoutes from './routes/inquiryRoutes.js';
import siteVisitRoutes from './routes/siteVisitRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import cmsRoutes from './routes/cmsRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS
const allowedOrigins = env.clientUrl.split(',').map((o) => o.trim());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || !env.isProd) {
        return callback(null, true);
      }
      return callback(new Error('CORS policy blocked this origin.'));
    },
    credentials: true,
  })
);

// Parsing & logging
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
if (!env.isProd) app.use(morgan('dev'));

// Basic NoSQL injection sanitization on body & query
app.use((req, _res, next) => {
  if (req.body) req.body = sanitizeMongoQuery(req.body);
  if (req.query) req.query = sanitizeMongoQuery(req.query);
  next();
});

// Rate limiting
app.use('/api', apiLimiter);

// Static uploads fallback (when Cloudinary is not configured)
app.use('/uploads', express.static(UPLOADS_DIR));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'Ravi Properties API',
    env: env.nodeEnv,
    mediaStorage: isCloudinaryConfigured() ? 'cloudinary' : 'local-uploads-fallback',
    timestamp: new Date().toISOString(),
  });
});

// SEO: robots.txt & dynamic sitemap.xml
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /dashboard\nDisallow: /owner\nSitemap: ${env.clientUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const properties = await Property.find({ listingStatus: { $in: ['published', 'approved'] } })
      .select('slug updatedAt')
      .limit(500)
      .lean();
    const staticPaths = ['', '/buy', '/rent', '/agents', '/about', '/contact'];
    const urls = [
      ...staticPaths.map((p) => `<url><loc>${env.clientUrl}${p}</loc><changefreq>weekly</changefreq></url>`),
      ...properties.map(
        (p) =>
          `<url><loc>${env.clientUrl}/properties/${p.slug}</loc><lastmod>${new Date(
            p.updatedAt
          ).toISOString()}</lastmod><changefreq>daily</changefreq></url>`
      ),
    ];
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join(
        ''
      )}</urlset>`
    );
  } catch (err) {
    next(err);
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/site-visits', siteVisitRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/cms', cmsRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/admin', adminRoutes);

// 404 & Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
    app.listen(env.port, () => {
      logger.info(`Ravi Properties API running on http://localhost:${env.port}`);
      logger.info(`Media storage mode: ${isCloudinaryConfigured() ? 'Cloudinary' : 'Local /uploads fallback'}`);
    });
  } catch (err) {
    logger.error('Unable to start server:', err.message);
    process.exit(1);
  }
};

// Only start directly when run as main module
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__dirname, 'server.js')) {
  startServer();
}

export default app;
