const Order = require('../../models/OrderModel');

module.exports = async () => {
  const orders = await Order.find({}).populate('user').populate('items.medicine');
  return { orders };
};
