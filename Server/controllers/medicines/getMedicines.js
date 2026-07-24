const Medicine = require('../../models/MedicineModel');

module.exports = async ({ search, category }) => {
  const query = {};

  if (search?.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [
      { name: regex },
      { category: regex },
      { manufacturer: regex },
      { description: regex },
    ];
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  const medicines = await Medicine.find(query).sort({ name: 1 });
  return { medicines };
};
