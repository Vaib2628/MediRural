const router = require('express').Router();
const userRouter = require('./userRoutes');
const medicineRouter = require('./medicineRoutes');
const orderRouter = require('./orderRoutes');
const cronRouter = require('./cron');

router.use('/users', userRouter);
router.use('/medicines', medicineRouter);
router.use('/orders', orderRouter);
router.use('/cron', cronRouter);

module.exports = router;
