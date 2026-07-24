const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');

const responseHandler = require('./middlewares/responseHandler');
const errorHandler = require('./middlewares/errorHandler');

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

app.use('/api', require('./routes/indexRouter'));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));