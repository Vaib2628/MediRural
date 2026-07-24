const Medicine = require('../../models/MedicineModel');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async ({ id, stock }) => {
  if (typeof stock !== 'number' || stock < 0) {
    throw createError(400, 'Stock must be a non-negative number');
  }

  const medicine = await Medicine.findByIdAndUpdate(id, { stock }, { new: true });
  if (!medicine) {
    throw createError(404, MESSAGES.MEDICINE_NOT_FOUND);
  }

  return { medicine };
};
