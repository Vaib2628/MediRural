const router = require('express').Router();
const validate = require('../middlewares/validate');
const medicineValidator = require('../validators/medicine');
const asyncHandler = require('../utility/asyncHandler');
const auth = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/medicines/getCategories')();
    return res.success({ data });
  })
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search, category } = req.query;
    const data = await require('../controllers/medicines/getMedicines')({ search, category });
    return res.success({ data });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/medicines/getMedicineById')(req.params.id);
    return res.success({ data });
  })
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const { stock } = req.body;
    const data = await require('../controllers/medicines/updateStock')({
      id: req.params.id,
      stock,
    });
    return res.success({ data });
  })
);

router.post(
  '/',
  auth,
  upload.single('image'),
  validate(medicineValidator.medicineValidation),
  asyncHandler(async (req, res) => {
    const medicineData = req.body.medicine ? JSON.parse(req.body.medicine) : req.body;
    if (req.file) {
      medicineData.imageUrl = req.file.path;
    }
    const data = await require('../controllers/medicines/createMedicine')({
      role: req.user.role,
      medicineData,
    });
    return res.success({ data, message: 'Medicine added successfully' }, 201);
  })
);

router.put(
  '/:id',
  auth,
  upload.single('image'),
  asyncHandler(async (req, res) => {
    const updateData = req.body.medicine ? JSON.parse(req.body.medicine) : req.body;
    if (req.file) {
      updateData.imageUrl = req.file.path;
    }
    const data = await require('../controllers/medicines/updateMedicine')({
      role: req.user.role,
      id: req.params.id,
      updateData,
    });
    return res.success({ data, message: 'Medicine updated successfully' });
  })
);

router.delete(
  '/:id',
  auth,
  asyncHandler(async (req, res) => {
    const data = await require('../controllers/medicines/deleteMedicine')({
      role: req.user.role,
      id: req.params.id,
    });
    return res.success({ data, message: 'Medicine deleted successfully' });
  })
);

module.exports = router;
