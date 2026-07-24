const Order = require('../../models/OrderModel');

module.exports = async (userId) => {
  const subscriptions = await Order.find({
    user: userId,
    isSubscription: true,
  }).populate('items.medicine');
  return { subscriptions };
};
