const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const Medicine = require('../models/MedicineModel');
const asyncHandler = require('../utility/asyncHandler');
const ExpressError = require('../utility/ExpressError');
const validate = require('../middlewares/validate');
const upload = require('../middlewares/upload');

const medicineValidators = [
  body('name').notEmpty().withMessage('Name is required'),
  body('price').isFloat({ gt: 0 }).withMessage('Price must be a positive number'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
];

router.get('/', asyncHandler(async (req, res) => {
  const medicines = await Medicine.find({});
  res.json({ success: true, medicines });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const medicine = await Medicine.findById(req.params.id);
  if (!medicine) throw new ExpressError(404, 'Medicine not found');
  res.json({ success: true, medicine });
}));

router.post('/', upload.single('image'), medicineValidators, validate, asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    throw new ExpressError(403, 'Forbidden');
  }

  const medicineData = req.body.medicine
    ? JSON.parse(req.body.medicine)
    : req.body;

  if (req.file) medicineData.imageUrl = req.file.path;

  const medicine = await Medicine.create(medicineData);
  res.status(201).json({ success: true, message: 'Medicine added successfully', medicine });
}));

router.put('/:id', upload.single('image'), asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    throw new ExpressError(403, 'Forbidden');
  }

  const updateData = req.body.medicine
    ? JSON.parse(req.body.medicine)
    : req.body;

  if (req.file) updateData.imageUrl = req.file.path;

  const medicine = await Medicine.findByIdAndUpdate(req.params.id, updateData, { new: true });
  res.json({ success: true, message: 'Medicine updated successfully', medicine });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    throw new ExpressError(403, 'Forbidden');
  }

  await Medicine.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Medicine deleted successfully' });
}));

module.exports = router;
