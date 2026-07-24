const Medicine = require('../../models/MedicineModel');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async ({ role, id }) => {
  if (role !== 'admin') {
    throw createError(403, MESSAGES.FORBIDDEN);
  }

  const medicine = await Medicine.findByIdAndDelete(id);
  if (!medicine) {
    throw createError(404, MESSAGES.MEDICINE_NOT_FOUND);
  }

  return { success: true };
};
