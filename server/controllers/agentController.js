import { Agent } from '../models/Agent.js';
import { Property } from '../models/Property.js';
import { asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const listPublicAgents = asyncHandler(async (_req, res) => {
  const agents = await Agent.find()
    .populate('user', 'name email phone avatar companyName bio city state isActive isVerified')
    .lean();

  const active = agents.filter((a) => a.user && a.user.isActive);
  const counts = await Property.aggregate([
    { $match: { listingStatus: { $in: ['published', 'approved'] } } },
    {
      $group: {
        _id: { $ifNull: ['$assignedAgent', '$owner'] },
        count: { $sum: 1 },
      },
    },
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  const result = active.map((a) => ({
    ...a,
    activeListings: map[String(a.user._id)] || 0,
  }));

  sendSuccess(res, result);
});
