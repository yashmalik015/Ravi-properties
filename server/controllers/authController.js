import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';
import { Agent } from '../models/Agent.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { signAccessToken, signRefreshToken, authCookieOptions, verifyRefreshToken } from '../utils/generateToken.js';
import { sendEmail } from '../utils/mailer.js';
import { createNotification, logActivity } from '../utils/audit.js';
import { env } from '../config/env.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role = 'buyer', companyName = '', city = '', state = '' } = req.body;

  if (!name || !email || !phone || !password) {
    throw new ApiError(400, 'Name, email, phone, and password are required.');
  }
  if (String(password).length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters.');
  }

  // Prevent self-assigning admin role
  const allowedSelfRoles = ['buyer', 'tenant', 'owner', 'agent'];
  const assignedRole = allowedSelfRoles.includes(role) ? role : 'buyer';

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    phone: phone.trim(),
    password,
    role: assignedRole,
    companyName: companyName.trim(),
    city: city.trim(),
    state: state.trim(),
    lastLoginAt: new Date(),
  });

  if (assignedRole === 'agent') {
    await Agent.create({
      user: user._id,
      designation: 'Property Advisor',
      serviceAreas: city ? [city] : [],
    });
  }

  await createNotification({
    userId: user._id,
    type: 'account_update',
    title: 'Welcome to Ravi Properties',
    message: `Your ${assignedRole} account is ready. Start exploring verified properties or managing your listings.`,
    link: assignedRole === 'owner' || assignedRole === 'agent' ? '/owner' : '/dashboard',
  });

  await logActivity({
    req,
    user,
    action: 'USER_REGISTERED',
    entityType: 'User',
    entityId: user._id,
    details: `Registered as ${assignedRole}`,
  });

  const token = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  res.cookie('rp_token', token, authCookieOptions);

  sendSuccess(res, { user: user.toSafeJSON(), token, refreshToken }, 'Account created successfully', 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact Ravi Properties.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  await logActivity({
    req,
    user,
    action: 'USER_LOGIN',
    entityType: 'User',
    entityId: user._id,
    details: `Logged in`,
  });

  const token = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  res.cookie('rp_token', token, authCookieOptions);

  sendSuccess(res, { user: user.toSafeJSON(), token, refreshToken }, 'Signed in successfully');
});

export const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  if (!env.googleClientId) {
    throw new ApiError(503, 'Google Sign-In is not configured on the server.');
  }
  if (!credential || typeof credential !== 'string') {
    throw new ApiError(400, 'Google ID token credential is required.');
  }

  const client = new OAuth2Client(env.googleClientId);
  let payload;
  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: env.googleClientId,
    });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, 'Invalid or expired Google credential.');
  }

  if (!payload?.sub || !payload?.email) {
    throw new ApiError(401, 'Incomplete Google account information.');
  }
  if (!payload.email_verified) {
    throw new ApiError(403, 'Your Google email address must be verified before signing in.');
  }

  const googleId = String(payload.sub);
  const email = String(payload.email).toLowerCase().trim();
  const name = String(payload.name || email.split('@')[0]).trim().slice(0, 100);
  const picture = payload.picture ? String(payload.picture) : '';

  let user = await User.findOne({ googleId });
  let isNewUser = false;

  if (!user) {
    // Link existing account with matching verified email without duplicating or changing its role
    user = await User.findOne({ email });
    if (user) {
      user.googleId = googleId;
      user.isVerified = true;
      if (!user.avatar?.url && picture) {
        user.avatar = { url: picture, publicId: '' };
      }
      user.lastLoginAt = new Date();
      await user.save({ validateBeforeSave: false });
    } else {
      // New Google user always receives standard customer role ('buyer'), never admin
      user = await User.create({
        name,
        email,
        phone: '',
        googleId,
        authProvider: 'google',
        role: 'buyer',
        isActive: true,
        isVerified: true,
        avatar: picture ? { url: picture, publicId: '' } : { url: '', publicId: '' },
        lastLoginAt: new Date(),
      });
      isNewUser = true;

      await createNotification({
        userId: user._id,
        type: 'account_update',
        title: 'Welcome to Ravi Properties',
        message: 'Your account was created with Google. Complete your phone number in your profile when ready.',
        link: '/dashboard?tab=profile',
      });
    }
  } else {
    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been deactivated. Please contact Ravi Properties.');
    }
    user.lastLoginAt = new Date();
    if (!user.avatar?.url && picture) {
      user.avatar = { url: picture, publicId: '' };
    }
    await user.save({ validateBeforeSave: false });
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact Ravi Properties.');
  }

  await logActivity({
    req,
    user,
    action: isNewUser ? 'USER_GOOGLE_REGISTERED' : 'USER_GOOGLE_LOGIN',
    entityType: 'User',
    entityId: user._id,
    details: `Google Sign-In (${user.role})`,
  });

  const token = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  res.cookie('rp_token', token, authCookieOptions);

  sendSuccess(
    res,
    { user: user.toSafeJSON(), token, refreshToken, isNewUser },
    isNewUser ? 'Account created with Google' : 'Signed in with Google'
  );
});

export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ApiError(400, 'Refresh token required.');
  const decoded = verifyRefreshToken(refreshToken);
  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) throw new ApiError(401, 'Invalid refresh token.');
  const token = signAccessToken(user);
  res.cookie('rp_token', token, authCookieOptions);
  sendSuccess(res, { token }, 'Token refreshed');
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie('rp_token');
  sendSuccess(res, null, 'Signed out successfully');
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  let agentProfile = null;
  if (user.role === 'agent') {
    agentProfile = await Agent.findOne({ user: user._id });
  }
  sendSuccess(res, { user: user.toSafeJSON(), agentProfile });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'companyName', 'bio', 'city', 'state', 'avatar'];
  const updates = {};
  for (const field of allowed) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  if (user.role === 'agent' && req.body.agentProfile) {
    const a = req.body.agentProfile;
    await Agent.findOneAndUpdate(
      { user: user._id },
      {
        designation: a.designation,
        reraLicense: a.reraLicense,
        experienceYears: a.experienceYears,
        specializations: a.specializations,
        serviceAreas: a.serviceAreas,
        languages: a.languages,
      },
      { upsert: true, new: true }
    );
  }

  await logActivity({
    req,
    action: 'PROFILE_UPDATED',
    entityType: 'User',
    entityId: user._id,
  });

  sendSuccess(res, { user: user.toSafeJSON() }, 'Profile updated successfully');
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current password and new password are required.');
  }
  if (String(newPassword).length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters.');
  }

  const user = await User.findById(req.user._id).select('+password');
  const match = await user.comparePassword(currentPassword);
  if (!match) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  await createNotification({
    userId: user._id,
    type: 'account_update',
    title: 'Password Changed',
    message: 'Your account password was updated successfully.',
    link: '/dashboard',
  });

  sendSuccess(res, null, 'Password changed successfully');
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, 'Email is required.');

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  // Always return neutral success message to avoid account enumeration
  if (!user) {
    return sendSuccess(res, null, 'If an account matches this email, a reset link has been sent.');
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordToken = hashed;
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Reset your Ravi Properties password',
    html: `<p>Hello ${user.name},</p><p>Click the link below to reset your password (valid for 30 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
  });

  sendSuccess(
    res,
    env.isProd ? null : { devResetUrl: resetUrl, note: 'Shown in non-production mode only when SMTP may be unconfigured.' },
    'If an account matches this email, a reset link has been sent.'
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) {
    throw new ApiError(400, 'Reset token and new password are required.');
  }
  if (String(password).length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters.');
  }

  const hashed = crypto.createHash('sha256').update(String(token)).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired reset token.');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  sendSuccess(res, null, 'Password reset successfully. You can now sign in.');
});
