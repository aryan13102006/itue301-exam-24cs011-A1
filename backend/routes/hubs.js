const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 });
const KEY = 'hubs:all';

router.get('/', async (req, res, next) => {
  try {
    const cached = cache.get(KEY);
    if (cached) return res.set('X-Cache', 'HIT').json({ success: true, hubs: cached });
    const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
    cache.set(KEY, hubs);
    res.set('X-Cache', 'MISS').json({ success: true, hubs });
  } catch (error) { next(error); }
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(KEY);
    res.json({ success: true, hub });
  } catch (error) { next(error); }
});

module.exports = router;
