const express = require('express');
const User = require('../models/User');
const Item = require('../models/Item');
const Donation = require('../models/Donation');
const Mission = require('../models/Mission');
const AdoptionRequest = require('../models/AdoptionRequest');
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
    const PetDonation = require('../models/Donation');
    const donations = await PetDonation.find().populate('owner', 'name email').lean();
    res.json(donations);
  } catch (e) { 
    console.error('Admin donations error:', e);
    next(e); 
  }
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

// list adoption requests
router.get('/adoption-requests', authRequired, adminOnly, async (req, res, next) => {
  try {
    const requests = await AdoptionRequest.find()
      .populate('pet', 'name type image')
      .populate('adopter', 'name email')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    res.json(requests);
  } catch (e) { next(e); }
});

// update user
router.put('/users/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    const { name, email, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role },
      { new: true, runValidators: true }
    ).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (e) { next(e); }
});

// delete user
router.delete('/users/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (e) { next(e); }
});

// update donation
router.put('/donations/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    const PetDonation = require('../models/Donation');
    const { name, description, type, status } = req.body;
    const donation = await PetDonation.findByIdAndUpdate(
      req.params.id,
      { name, description, type, status },
      { new: true, runValidators: true }
    ).populate('owner', 'name');
    if (!donation) return res.status(404).json({ error: 'Donation not found' });
    res.json(donation);
  } catch (e) { next(e); }
});

// delete donation
router.delete('/donations/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    const PetDonation = require('../models/Donation');
    await PetDonation.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (e) { next(e); }
});

// update adoption request
router.put('/adoption-requests/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const request = await AdoptionRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('pet', 'name').populate('adopter', 'name').populate('owner', 'name');
    if (!request) return res.status(404).json({ error: 'Request not found' });
    res.json(request);
  } catch (e) { next(e); }
});

// delete adoption request
router.delete('/adoption-requests/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    await AdoptionRequest.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (e) { next(e); }
});

// update mission
router.put('/missions/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    const { title, description, status } = req.body;
    const mission = await Mission.findByIdAndUpdate(
      req.params.id,
      { title, description, status },
      { new: true, runValidators: true }
    ).populate('reporter', 'name');
    if (!mission) return res.status(404).json({ error: 'Mission not found' });
    res.json(mission);
  } catch (e) { next(e); }
});

module.exports = router;
