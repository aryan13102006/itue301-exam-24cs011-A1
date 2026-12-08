require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');

async function seed() {
  if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI in backend/.env');
  await mongoose.connect(process.env.MONGO_URI);
  for (const hub of [
    { name: 'Ahmedabad Central', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Vadodara North', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Surat South', city: 'Surat', pincode: '395003', isOperational: false }
  ]) await Hub.updateOne({ name: hub.name }, { $set: hub }, { upsert: true, runValidators: true });
  console.log('Seeded three hubs');
  await mongoose.disconnect();
}
seed().catch(error => { console.error(error); process.exit(1); });
