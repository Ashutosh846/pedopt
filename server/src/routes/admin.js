const express = require('express');
const User = require('../models/User');
const Item = require('../models/Item');
const Donation = require('../models/Donation');
const Mission = require('../models/Mission');
const authRequired = require('../middleware/auth');
const adminOnly = require('../middleware/admin');

const router = express.Router();

// list users
router.get('/users', authRequired, adminOnly, async (req, res, next) => {
  try {
    const users = await User.find().select('-password').lean();
    res.json(users);
  } catch (e) { next(e); }
});

// list items
router.get('/items', authRequired, adminOnly, async (req, res, next) => {
  try {
    const items = await Item.find().populate('owner', 'name email').lean();
    res.json(items);
  } catch (e) { next(e); }
});

// delete item
router.delete('/items/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    await Item.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (e) { next(e); }
});

// list donations
router.get('/donations', authRequired, adminOnly, async (req, res, next) => {
  try {
    const donations = await Donation.find().populate('donor', 'name email').lean();
    res.json(donations);
  } catch (e) { next(e); }
});

// list missions
router.get('/missions', authRequired, adminOnly, async (req, res, next) => {
  try {
    const missions = await Mission.find().populate('reporter', 'name email').lean();
    res.json(missions);
  } catch (e) { next(e); }
});

// delete mission
router.delete('/missions/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    await Mission.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (e) { next(e); }
});

module.exports = router;
