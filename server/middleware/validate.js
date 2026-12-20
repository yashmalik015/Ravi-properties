import { ApiError } from '../utils/apiResponse.js';

export const validateBody = (schema) => (req, _res, next) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return next(new ApiError(400, details[0]?.message || 'Validation failed', details));
  }
  req.body = parsed.data;
  next();
};
