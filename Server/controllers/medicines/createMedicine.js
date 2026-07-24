const Medicine = require('../../models/MedicineModel');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async ({ role, medicineData }) => {
  if (role !== 'admin') {
    throw createError(403, MESSAGES.FORBIDDEN);
  }

  const medicine = await Medicine.create(medicineData);
  return { medicine };
};
