const Order = require('../../models/OrderModel');

module.exports = async (userId) => {
  const orders = await Order.find({ user: userId }).populate('items.medicine');
  return { orders };
};
