const Medicine = require('../../models/MedicineModel');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async ({ role, id, updateData }) => {
  if (role !== 'admin') {
    throw createError(403, MESSAGES.FORBIDDEN);
  }

  const medicine = await Medicine.findByIdAndUpdate(id, updateData, { new: true });
  if (!medicine) {
    throw createError(404, MESSAGES.MEDICINE_NOT_FOUND);
  }

  return { medicine };
};
