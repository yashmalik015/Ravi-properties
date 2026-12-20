import { User } from '../models/User.js';
import { ApiError } from '../utils/apiResponse.js';
import { verifyAccessToken } from '../utils/generateToken.js';

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.rp_token) {
    return req.cookies.rp_token;
  }
  return null;
};

export const protect = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return next(new ApiError(401, 'Authentication required. Please sign in.'));
    }
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub);
    if (!user) {
      return next(new ApiError(401, 'Account no longer exists.'));
    }
    if (!user.isActive) {
      return next(new ApiError(403, 'Your account has been deactivated. Contact support.'));
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Session expired. Please sign in again.'));
    }
    return next(new ApiError(401, 'Invalid authentication token.'));
  }
};

export const optionalAuth = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return next();
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub);
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
};

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required.'));
  }
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission to perform this action.'));
  }
  next();
};
