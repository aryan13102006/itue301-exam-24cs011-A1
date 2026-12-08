const express = require('express');
const { randomBytes } = require('node:crypto');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
router.use(authGuard);

router.post('/', authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) return res.status(400).json({ success: false, message: 'Choose an operational origin hub' });
    const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
    const parcel = await Parcel.create({
      trackingId: `SP${Date.now()}${randomBytes(4).toString('hex').toUpperCase()}`,
      customerId: req.user.id, originHubId: hub.id, destinationCity: destinationCity.trim(), weightKg,
      serviceType, charge
    });
    const customer = await Customer.findById(req.user.id);
    res.status(201).json({ success: true, parcel });
    parcelEvents.emit('parcel-booked', { trackingId: parcel.trackingId, destinationCity: parcel.destinationCity, email: customer?.email || '' });
  } catch (error) { next(error); }
});

router.get('/my', authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id }).sort({ createdAt: -1 }).populate('originHubId', 'name city');
    res.json({ success: true, parcels });
  } catch (error) { next(error); }
});

router.get('/agent', authorize('agent'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find().sort({ createdAt: -1 }).limit(100)
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email');
    res.json({ success: true, parcels });
  } catch (error) { next(error); }
});

router.patch('/:id/cancel', async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (String(parcel.customerId) !== req.user.id) return res.status(403).json({ success: false, message: 'Not your parcel' });
    if (parcel.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    parcel.status = 'cancelled';
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (error) { next(error); }
});

router.patch('/:id/status', authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    const nextStatus = FLOW[FLOW.indexOf(parcel.status) + 1];
    if (!nextStatus || req.body?.status !== nextStatus) {
      return res.status(400).json({ success: false, message: `Next status must be ${nextStatus || 'none; parcel is final'}` });
    }
    const updated = await Parcel.findOneAndUpdate(
      { _id: parcel.id, status: parcel.status },
      { $set: { status: nextStatus } },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(409).json({ success: false, message: 'Status changed. Refresh and try again.' });
    res.json({ success: true, parcel: updated });
  } catch (error) { next(error); }
});

module.exports = router;
