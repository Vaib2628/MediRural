const Order = require('../../models/OrderModel');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async ({ id, userId, userRole, updateData }) => {
  const order = await Order.findById(id);
  if (!order) {
    throw createError(404, MESSAGES.ORDER_NOT_FOUND);
  }

  if (
    order.user.toString() !== userId &&
    userRole !== 'admin' &&
    userRole !== 'supplier'
  ) {
    throw createError(403, MESSAGES.ORDER_NOT_AUTHORIZED);
  }

  if (order.isSubscription && updateData.subscriptionDetails?.status) {
    const validSubscriptionStatuses = ['active', 'paused', 'cancelled'];
    const newSubscriptionStatus = updateData.subscriptionDetails.status;

    if (!validSubscriptionStatuses.includes(newSubscriptionStatus)) {
      throw createError(400, MESSAGES.INVALID_SUBSCRIPTION_STATUS);
    }

    if (
      newSubscriptionStatus === 'active' &&
      order.subscriptionDetails?.status === 'paused'
    ) {
      const nextDelivery = new Date();
      if (order.subscriptionDetails?.frequency === 'weekly') {
        nextDelivery.setDate(nextDelivery.getDate() + 7);
      } else if (order.subscriptionDetails?.frequency === 'monthly') {
        nextDelivery.setMonth(nextDelivery.getMonth() + 1);
      }
      updateData.subscriptionDetails = {
        ...order.subscriptionDetails.toObject(),
        status: newSubscriptionStatus,
        nextDeliveryDate: nextDelivery,
      };
    } else {
      updateData.subscriptionDetails = {
        ...order.subscriptionDetails.toObject(),
        status: newSubscriptionStatus,
      };
    }
  }

  const updatedOrder = await Order.findByIdAndUpdate(id, updateData, { new: true });
  return { order: updatedOrder };
};
