const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');

const orderRoutes = require('./routes/orderRoutes');
const userRoutes = require('./routes/userRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const cronRoutes = require('./routes/cron');

const auth = require('./middlewares/auth');
const responseHandler = require('./middlewares/responseHandler');
const errorHandler = require('./middlewares/errorHandler');

const Medicine = require('./models/MedicineModel');
const asyncHandler = require('./utility/asyncHandler');

dotenv.config();

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(responseHandler);

mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/medirural')
  .then(() => console.log('MongoDB connected:', mongoose.connection.name))
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

// Public routes
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/cron', cronRoutes);

app.get('/api/medicines/categories', asyncHandler(async (req, res) => {
  const categories = await Medicine.distinct('category');
  res.success({ categories });
}));

app.get('/api/medicines', asyncHandler(async (req, res) => {
  const { search, category } = req.query;
  const query = {};

  if (search?.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: regex }, { category: regex }, { manufacturer: regex }, { description: regex }];
  }

  if (category && category !== 'All') query.category = category;

  const medicines = await Medicine.find(query).sort({ name: 1 });
  res.success({ medicines });
}));

app.get('/api/medicines/:id', asyncHandler(async (req, res) => {
  const medicine = await Medicine.findById(req.params.id);
  res.success({ medicine });
}));

app.patch('/api/medicines/:id', asyncHandler(async (req, res) => {
  const { stock } = req.body;

  if (typeof stock !== 'number' || stock < 0) {
    return res.status(400).json({ success: false, message: 'Stock must be a non-negative number' });
  }

  const medicine = await Medicine.findByIdAndUpdate(req.params.id, { stock }, { new: true });

  if (!medicine) {
    return res.status(404).json({ success: false, message: 'Medicine not found' });
  }

  res.success({ medicine });
}));

// Protected medicine routes (admin operations)
app.use('/api/medicines', auth, medicineRoutes);

app.get('/', (req, res) => res.success({ message: 'MediRural API' }));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));