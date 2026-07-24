const router = require('express').Router();
const asyncHandler = require('../utility/asyncHandler');

router.post(
  '/run-subscription-cron',
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/cron/runSubscriptionCron')();
    return res.success({
      message: `Auto-created ${data.count} subscription orders.`,
      data,
    });
  })
);

module.exports = router;
