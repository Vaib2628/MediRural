const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const Order = require('../models/OrderModel');
const User = require('../models/UserModel');
const asyncHandler = require('../utility/asyncHandler');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');

const shippingValidators = [
  body('shipping.name').notEmpty().withMessage('Name is required'),
  body('shipping.email').isEmail().withMessage('Valid email is required'),
  body('shipping.phone').matches(/^[0-9]{10}$/).withMessage('Valid 10-digit phone is required'),
  body('shipping.address').notEmpty().withMessage('Address is required'),
  body('shipping.city').notEmpty().withMessage('City is required'),
  body('shipping.state').notEmpty().withMessage('State is required'),
  body('shipping.pincode').matches(/^[0-9]{6}$/).withMessage('Valid 6-digit pincode is required'),
  body('shipping.country').notEmpty().withMessage('Country is required'),
];

router.get('/', auth, asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate('user').populate('items.medicine');
  res.json({ success: true, orders });
}));

router.get('/user', auth, asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).populate('items.medicine');
  res.json({ success: true, orders });
}));

router.get('/user/subscriptions', auth, asyncHandler(async (req, res) => {
  const subscriptions = await Order.find({
    user: req.user.id,
    isSubscription: true,
  }).populate('items.medicine');
  res.json({ success: true, subscriptions });
}));

router.get('/supplier', auth, asyncHandler(async (req, res) => {
  if (req.user.role !== 'supplier') {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  const supplier = await User.findById(req.user.id);
  if (!supplier?.address?.pincode) {
    return res.status(400).json({ success: false, message: 'Supplier pincode not found' });
  }

  const orders = await Order.find({ 'shipping.pincode': supplier.address.pincode })
    .populate('user', 'name email phone')
    .populate('items.medicine', 'name price');

  res.json({ success: true, orders, supplierPincode: supplier.address.pincode });
}));

router.get('/supplier/revenue', auth, asyncHandler(async (req, res) => {
  if (req.user.role !== 'supplier') {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  const supplier = await User.findById(req.user.id);
  if (!supplier?.address?.pincode) {
    return res.status(400).json({ success: false, message: 'Supplier pincode not found' });
  }

  const { period = '7d' } = req.query;
  const days = period === '30d' ? 30 : period === '90d' ? 90 : 7;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const orders = await Order.find({
    'shipping.pincode': supplier.address.pincode,
    createdAt: { $gte: startDate },
  }).populate('items.medicine', 'name price');

  const dailyRevenue = [];
  const medicineSales = {};
  let totalRevenue = 0;

  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - (days - i - 1));
    date.setHours(0, 0, 0, 0);
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const dayOrders = orders.filter(o => o.createdAt >= date && o.createdAt < nextDate);
    const dayRevenue = dayOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    totalRevenue += dayRevenue;

    dailyRevenue.push({ date: date.toISOString().split('T')[0], revenue: dayRevenue, orders: dayOrders.length });
  }

  orders.forEach(order => {
    order.items.forEach(item => {
      const name = item.medicine.name;
      if (!medicineSales[name]) medicineSales[name] = { sales: 0, revenue: 0 };
      medicineSales[name].sales += item.quantity;
      medicineSales[name].revenue += item.price * item.quantity;
    });
  });

  const medicineSalesArray = Object.entries(medicineSales)
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.revenue - a.revenue);

  const firstDay = dailyRevenue[0]?.revenue || 0;
  const lastDay = dailyRevenue[dailyRevenue.length - 1]?.revenue || 0;
  const growthRate = firstDay > 0 ? parseFloat(((lastDay - firstDay) / firstDay * 100).toFixed(1)) : 0;

  res.json({
    success: true,
    dailyRevenue,
    medicineSales: medicineSalesArray,
    totalRevenue,
    totalOrders: orders.length,
    averageOrderValue: orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0,
    growthRate,
    supplierPincode: supplier.address.pincode,
    period,
  });
}));

router.get('/supplier/stats', auth, asyncHandler(async (req, res) => {
  if (req.user.role !== 'supplier') {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  const supplier = await User.findById(req.user.id);
  if (!supplier?.address?.pincode) {
    return res.status(400).json({ success: false, message: 'Supplier pincode not found' });
  }

  const orders = await Order.find({ 'shipping.pincode': supplier.address.pincode });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  weekStart.setHours(0, 0, 0, 0);

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  res.json({
    success: true,
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    confirmedOrders: orders.filter(o => o.status === 'confirmed').length,
    shippedOrders: orders.filter(o => o.status === 'shipped').length,
    deliveredOrders: orders.filter(o => o.status === 'delivered').length,
    cancelledOrders: orders.filter(o => o.status === 'cancelled').length,
    todayOrders: orders.filter(o => o.createdAt >= today && o.createdAt < tomorrow).length,
    thisWeekOrders: orders.filter(o => o.createdAt >= weekStart).length,
    totalRevenue,
    averageOrderValue: orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0,
    supplierPincode: supplier.address.pincode,
  });
}));

router.post('/', auth, shippingValidators, validate, asyncHandler(async (req, res) => {
  if (req.body.isSubscription && req.body.subscriptionDetails && !req.body.subscriptionDetails.nextDeliveryDate) {
    const { duration } = req.body.subscriptionDetails;
    const nextDate = new Date();
    if (duration === '7days') nextDate.setDate(nextDate.getDate() + 7);
    else if (duration === '1month') nextDate.setMonth(nextDate.getMonth() + 1);
    req.body.subscriptionDetails.nextDeliveryDate = nextDate;
  }

  const order = await Order.create(req.body);
  res.status(201).json({ success: true, message: 'Order created successfully', order });
}));

router.put('/:id', auth, asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  if (order.user.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'supplier') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  if (order.isSubscription && req.body.subscriptionDetails?.status) {
    const validStatuses = ['active', 'paused', 'cancelled'];
    const newStatus = req.body.subscriptionDetails.status;

    if (!validStatuses.includes(newStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid subscription status' });
    }

    const nextDelivery = new Date();
    if (newStatus === 'active' && order.subscriptionDetails?.status === 'paused') {
      if (order.subscriptionDetails?.frequency === 'weekly') nextDelivery.setDate(nextDelivery.getDate() + 7);
      else if (order.subscriptionDetails?.frequency === 'monthly') nextDelivery.setMonth(nextDelivery.getMonth() + 1);
      req.body.subscriptionDetails = { ...order.subscriptionDetails.toObject(), status: newStatus, nextDeliveryDate: nextDelivery };
    } else {
      req.body.subscriptionDetails = { ...order.subscriptionDetails.toObject(), status: newStatus };
    }
  }

  const updated = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, message: 'Order updated successfully', order: updated });
}));

router.delete('/:id', auth, asyncHandler(async (req, res) => {
  await Order.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Order deleted successfully' });
}));

module.exports = router;
