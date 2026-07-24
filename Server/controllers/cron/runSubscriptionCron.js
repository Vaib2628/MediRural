const runAutoOrders = require('../../cron/autoOrders');

module.exports = async () => {
  const count = await runAutoOrders();
  return { count };
};
