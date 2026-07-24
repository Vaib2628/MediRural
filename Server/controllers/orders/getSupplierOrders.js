const Order = require('../../models/OrderModel');
const User = require('../../models/UserModel');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async ({ userId, userRole }) => {
  if (userRole !== 'supplier') {
    throw createError(403, MESSAGES.FORBIDDEN);
  }

  const supplier = await User.findById(userId);
  if (!supplier?.address?.pincode) {
    throw createError(400, MESSAGES.SUPPLIER_PINCODE_NOT_FOUND);
  }

  const supplierPincode = supplier.address.pincode;

  const orders = await Order.find({
    'shipping.pincode': supplierPincode,
  })
    .populate('user', 'name email phone')
    .populate('items.medicine', 'name price');

  return {
    orders,
    supplierPincode,
    message: `Showing orders for pincode: ${supplierPincode}`,
  };
};
