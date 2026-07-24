const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const createError = require('http-errors');
const Medicine = require('../models/MedicineModel');
const asyncHandler = require('../utility/asyncHandler');
const validate = require('../middlewares/validate');
const MESSAGES = require('../utility/constants');
const upload = require('../middlewares/upload');

const medicineValidators = [
  body('name').notEmpty().withMessage('Name is required'),
  body('price').isFloat({ gt: 0 }).withMessage('Price must be a positive number'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
];

router.get('/', asyncHandler(async (req, res) => {
  const medicines = await Medicine.find({});
  res.success({ medicines });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const medicine = await Medicine.findById(req.params.id);
  if (!medicine) throw createError(404, MESSAGES.MEDICINE_NOT_FOUND);
  res.success({ medicine });
}));

router.post('/', upload.single('image'), validate(medicineValidators), asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') throw createError(403, MESSAGES.FORBIDDEN);

  const medicineData = req.body.medicine ? JSON.parse(req.body.medicine) : req.body;
  if (req.file) medicineData.imageUrl = req.file.path;

  const medicine = await Medicine.create(medicineData);
  res.success({ message: 'Medicine added successfully', medicine }, 201);
}));

router.put('/:id', upload.single('image'), asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') throw createError(403, MESSAGES.FORBIDDEN);

  const updateData = req.body.medicine ? JSON.parse(req.body.medicine) : req.body;
  if (req.file) updateData.imageUrl = req.file.path;

  const medicine = await Medicine.findByIdAndUpdate(req.params.id, updateData, { new: true });
  res.success({ message: 'Medicine updated successfully', medicine });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') throw createError(403, MESSAGES.FORBIDDEN);

  await Medicine.findByIdAndDelete(req.params.id);
  res.success({ message: 'Medicine deleted successfully' });
}));

module.exports = router;
