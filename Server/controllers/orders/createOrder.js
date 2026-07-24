const Order = require('../../models/OrderModel');

module.exports = async ({ orderData, userId }) => {
  const data = { ...orderData, user: userId };

  if (data.isSubscription && data.subscriptionDetails) {
    const { duration, nextDeliveryDate } = data.subscriptionDetails;

    if (!nextDeliveryDate) {
      const calculatedDate = new Date();
      if (duration === '7days') {
        calculatedDate.setDate(calculatedDate.getDate() + 7);
      } else if (duration === '1month') {
        calculatedDate.setMonth(calculatedDate.getMonth() + 1);
      }
      data.subscriptionDetails.nextDeliveryDate = calculatedDate;
    }
  }

  const order = new Order(data);
  await order.save();

  return { order };
};
