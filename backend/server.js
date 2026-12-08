require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const requestLogger = require('./middleware/requestLogger');
require('./listeners/notificationListener');

const app = express();
app.use(requestLogger);
app.use(cors());
app.use(express.json());
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/hubs', require('./routes/hubs'));
app.use('/api/v1/parcels', require('./routes/parcels'));
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: Object.values(error.errors).map(item => item.message) });
  }
  if (error.code === 11000) return res.status(409).json({ success: false, message: 'A unique value already exists' });
  if (error.name === 'CastError') return res.status(400).json({ success: false, message: `Invalid ${error.path}` });
  if (error instanceof SyntaxError && error.status === 400) return res.status(400).json({ success: false, message: 'Invalid JSON body' });
  console.error(error);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

async function start() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env');
  await mongoose.connect(process.env.MONGO_URI);
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => console.log(`SwiftParcel API listening on ${port}`));
}
if (require.main === module) start().catch(error => { console.error(error); process.exit(1); });
module.exports = app;
