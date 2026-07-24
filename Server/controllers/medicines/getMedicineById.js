const Medicine = require('../../models/MedicineModel');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async (id) => {
  const medicine = await Medicine.findById(id);
  if (!medicine) {
    throw createError(404, MESSAGES.MEDICINE_NOT_FOUND);
  }
  return { medicine };
};
