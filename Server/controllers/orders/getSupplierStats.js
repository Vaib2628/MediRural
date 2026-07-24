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
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const thisWeekStart = new Date();
  thisWeekStart.setDate(thisWeekStart.getDate() - 7);
  thisWeekStart.setHours(0, 0, 0, 0);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((order) => order.status === 'pending').length;
  const confirmedOrders = orders.filter((order) => order.status === 'confirmed').length;
  const shippedOrders = orders.filter((order) => order.status === 'shipped').length;
  const deliveredOrders = orders.filter((order) => order.status === 'delivered').length;
  const cancelledOrders = orders.filter((order) => order.status === 'cancelled').length;

  const todayOrders = orders.filter(
    (order) => order.createdAt >= today && order.createdAt < tomorrow
  ).length;

  const thisWeekOrders = orders.filter(
    (order) => order.createdAt >= thisWeekStart
  ).length;

  const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
  const averageOrderValue =
    totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  return {
    totalOrders,
    pendingOrders,
    confirmedOrders,
    shippedOrders,
    deliveredOrders,
    cancelledOrders,
    totalRevenue,
    averageOrderValue,
    todayOrders,
    thisWeekOrders,
    supplierPincode,
  };
};
