const router = require('express').Router();
const validate = require('../middlewares/validate');
const orderValidator = require('../validators/order');
const asyncHandler = require('../utility/asyncHandler');
const auth = require('../middlewares/auth');

router.get(
  '/',
  auth,
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/orders/getOrders')();
    return res.success({ data });
  })
);

router.get(
  '/user',
  auth,
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/orders/getUserOrders')(req.user.id);
    return res.success({ data });
  })
);

router.get(
  '/user/subscriptions',
  auth,
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/orders/getUserSubscriptions')(req.user.id);
    return res.success({ data });
  })
);

router.get(
  '/supplier',
  auth,
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/orders/getSupplierOrders')({
      userId: req.user.id,
      userRole: req.user.role,
    });
    return res.success({ data });
  })
);

router.get(
  '/supplier/revenue',
  auth,
  asyncHandler(async (req, res) => {
    const { period = '7d' } = req.query;
    const data = await require('../controllers/orders/getSupplierRevenue')({
      userId: req.user.id,
      userRole: req.user.role,
      period,
    });
    return res.success({ data });
  })
);

router.get(
  '/supplier/stats',
  auth,
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/orders/getSupplierStats')({
      userId: req.user.id,
      userRole: req.user.role,
    });
    return res.success({ data });
  })
);

router.post(
  '/',
  auth,
  validate(orderValidator.orderValidation),
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/orders/createOrder')({
      orderData: req.body,
      userId: req.user.id,
    });
    return res.success({ data, message: 'Order created successfully' }, 201);
  })
);

router.put(
  '/:id',
  auth,
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/orders/updateOrder')({
      id: req.params.id,
      userId: req.user.id,
      userRole: req.user.role,
      updateData: req.body,
    });
    return res.success({ data, message: 'Order updated successfully' });
  })
);

router.delete(
  '/:id',
  auth,
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/orders/deleteOrder')(req.params.id);
    return res.success({ data, message: 'Order deleted successfully' });
  })
);

module.exports = router;
