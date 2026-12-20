import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';

import { env, isCloudinaryConfigured } from './config/env.js';
import { connectDB, getDatabaseState } from './config/db.js';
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

app.set('trust proxy', 1);

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  })
);

// Explicit CORS allowlist (never wildcard with credentials)
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    if (env.corsOrigins.includes(normalized)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin not allowed by CORS: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Parsing & logging
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
if (!env.isProd) app.use(morgan('dev'));

// NoSQL injection sanitization on body & query
app.use((req, _res, next) => {
  if (req.body) req.body = sanitizeMongoQuery(req.body);
  if (req.query) req.query = sanitizeMongoQuery(req.query);
  next();
});

// Rate limiting
app.use('/api', apiLimiter);

// Static uploads fallback (local development only)
if (!env.isVercel) {
  app.use('/uploads', express.static(UPLOADS_DIR));
}

// Root status check
app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'ravi-properties-api',
    health: '/api/health',
  });
});

// Production health check — reflects actual MongoDB connectivity
app.get('/api/health', async (_req, res) => {
  let dbState = getDatabaseState();
  if (dbState !== 'connected' && env.mongoUri) {
    try {
      await connectDB();
      dbState = getDatabaseState();
    } catch {
      dbState = 'disconnected';
    }
  }
  const ok = dbState === 'connected';
  res.status(ok ? 200 : 503).json({
    ok,
    success: ok,
    service: 'ravi-properties-api',
    database: dbState,
    env: env.nodeEnv,
    mediaStorage: isCloudinaryConfigured() ? 'cloudinary' : 'not-configured',
    timestamp: new Date().toISOString(),
  });
});

// Ensure cached MongoDB connection is ready for every serverless API invocation
const ensureDb = async (_req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    logger.error('Database unavailable for request:', err.message);
    res.status(503).json({
      success: false,
      message: 'Database connection is currently unavailable. Please verify server configuration.',
    });
  }
};

// SEO: robots.txt & dynamic sitemap.xml
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /dashboard\nDisallow: /owner\nSitemap: ${env.clientUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', ensureDb, async (_req, res, next) => {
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

// API Routes (with serverless-safe cached DB connection)
app.use('/api/auth', ensureDb, authRoutes);
app.use('/api/properties', ensureDb, propertyRoutes);
app.use('/api/wishlist', ensureDb, wishlistRoutes);
app.use('/api/inquiries', ensureDb, inquiryRoutes);
app.use('/api/site-visits', ensureDb, siteVisitRoutes);
app.use('/api/notifications', ensureDb, notificationRoutes);
app.use('/api/cms', ensureDb, cmsRoutes);
app.use('/api/uploads', ensureDb, uploadRoutes);
app.use('/api/admin', ensureDb, adminRoutes);

// 404 & Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  try {
    if (env.mongoUri) {
      await connectDB();
    } else {
      logger.warn('MONGODB_URI is not set — server started without DB connection.');
    }
    app.listen(env.port, () => {
      logger.info(`Ravi Properties API running on http://localhost:${env.port}`);
      logger.info(`Allowed CORS origins: ${env.corsOrigins.join(', ')}`);
      logger.info(`Media storage mode: ${isCloudinaryConfigured() ? 'Cloudinary' : 'Local /uploads fallback'}`);
    });
  } catch (err) {
    logger.error('Unable to start server:', err.message);
    process.exit(1);
  }
};

// Only start HTTP listener when executed directly (NOT when imported by Vercel)
if (!env.isVercel && process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__dirname, 'server.js')) {
  startServer();
}

export default app;
