import { Wishlist } from '../models/Wishlist.js';
import { Property } from '../models/Property.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const items = await Wishlist.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate({
      path: 'property',
      populate: { path: 'owner', select: 'name phone companyName' },
    })
    .lean();

  const valid = items.filter((item) => item.property);
  sendSuccess(res, valid);
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;
  const property = await Property.findById(propertyId);
  if (!property) throw new ApiError(404, 'Property not found.');

  const existing = await Wishlist.findOne({ user: req.user._id, property: propertyId });
  if (existing) {
    return sendSuccess(res, existing, 'Property is already in your wishlist.');
  }

  const item = await Wishlist.create({ user: req.user._id, property: propertyId });
  await Property.updateOne({ _id: propertyId }, { $inc: { wishlistCount: 1 } });

  sendSuccess(res, item, 'Added to wishlist', 201);
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;
  const deleted = await Wishlist.findOneAndDelete({ user: req.user._id, property: propertyId });
  if (deleted) {
    await Property.updateOne({ _id: propertyId, wishlistCount: { $gt: 0 } }, { $inc: { wishlistCount: -1 } });
  }
  sendSuccess(res, null, 'Removed from wishlist');
});
