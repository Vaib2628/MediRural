const Order = require('../../models/OrderModel');
const User = require('../../models/UserModel');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async ({ userId, userRole, period }) => {
  if (userRole !== 'supplier') {
    throw createError(403, MESSAGES.FORBIDDEN);
  }

  const supplier = await User.findById(userId);
  if (!supplier?.address?.pincode) {
    throw createError(400, MESSAGES.SUPPLIER_PINCODE_NOT_FOUND);
  }

  const supplierPincode = supplier.address.pincode;
  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const orders = await Order.find({
    'shipping.pincode': supplierPincode,
    createdAt: { $gte: startDate },
  }).populate('items.medicine', 'name price');

  const dailyRevenue = [];
  const medicineSales = {};
  let totalRevenue = 0;
  const totalOrders = orders.length;

  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - (days - i - 1));
    date.setHours(0, 0, 0, 0);

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const dayOrders = orders.filter(
      (order) => order.createdAt >= date && order.createdAt < nextDate
    );

    const dayRevenue = dayOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const dayOrderCount = dayOrders.length;

    dailyRevenue.push({
      date: date.toISOString().split('T')[0],
      revenue: dayRevenue,
      orders: dayOrderCount,
    });

    totalRevenue += dayRevenue;
  }

  orders.forEach((order) => {
    order.items.forEach((item) => {
      if (item.medicine) {
        const medicineName = item.medicine.name;
        if (!medicineSales[medicineName]) {
          medicineSales[medicineName] = { sales: 0, revenue: 0 };
        }
        medicineSales[medicineName].sales += item.quantity;
        medicineSales[medicineName].revenue += item.price * item.quantity;
      }
    });
  });

  const medicineSalesArray = Object.entries(medicineSales)
    .map(([name, data]) => ({
      name,
      sales: data.sales,
      revenue: data.revenue,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const firstDayRevenue = dailyRevenue[0]?.revenue || 0;
  const lastDayRevenue = dailyRevenue[dailyRevenue.length - 1]?.revenue || 0;
  const growthRate =
    firstDayRevenue > 0
      ? ((lastDayRevenue - firstDayRevenue) / firstDayRevenue * 100).toFixed(1)
      : 0;

  return {
    dailyRevenue,
    medicineSales: medicineSalesArray,
    totalRevenue,
    totalOrders,
    averageOrderValue: totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0,
    growthRate: parseFloat(growthRate),
    supplierPincode,
    period,
  };
};
