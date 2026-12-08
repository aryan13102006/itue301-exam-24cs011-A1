const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();
const publicCustomer = user => ({ id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role });

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must have at least 8 characters' });
    }
    const customer = await Customer.create({ name, email, password: await bcrypt.hash(password, 12), phone, role: 'customer' });
    res.status(201).json({ success: true, customer: publicCustomer(customer) });
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const customer = typeof email === 'string' ? await Customer.findOne({ email: email.toLowerCase().trim() }).select('+password') : null;
    if (!customer || typeof password !== 'string' || !(await bcrypt.compare(password, customer.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: customer.id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ success: true, token, customer: publicCustomer(customer) });
  } catch (error) { next(error); }
});

module.exports = router;
