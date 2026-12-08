require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Customer = require('./models/Customer');

async function provisionAgent() {
  const { MONGO_URI, AGENT_EMAIL, AGENT_PASSWORD, AGENT_NAME } = process.env;
  if (!MONGO_URI || !AGENT_EMAIL || !AGENT_PASSWORD || !AGENT_NAME) {
    throw new Error('Set MONGO_URI, AGENT_EMAIL, AGENT_PASSWORD, and AGENT_NAME in backend/.env');
  }
  if (AGENT_PASSWORD.length < 8) throw new Error('AGENT_PASSWORD must have at least 8 characters');
  await mongoose.connect(MONGO_URI);
  const email = AGENT_EMAIL.toLowerCase().trim();
  if (await Customer.exists({ email })) throw new Error('This email already has an account');
  await Customer.create({ name: AGENT_NAME, email, password: await bcrypt.hash(AGENT_PASSWORD, 12), role: 'agent' });
  console.log(`Agent account created for ${email}`);
  await mongoose.disconnect();
}
provisionAgent().catch(error => { console.error(error.message); process.exit(1); });
