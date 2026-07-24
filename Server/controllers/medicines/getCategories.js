const Medicine = require('../../models/MedicineModel');

module.exports = async () => {
  const categories = await Medicine.distinct('category');
  return { categories };
};
