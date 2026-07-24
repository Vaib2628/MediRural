const Order = require('../../models/OrderModel');

module.exports = async (id) => {
  await Order.findByIdAndDelete(id);
  return { success: true };
};
