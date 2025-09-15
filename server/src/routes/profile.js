const express = require('express');
const User = require('../models/User');
const authRequired = require('../middleware/auth');
const router = express.Router();

router.get('/', authRequired, async (req, res, next) => {
  try{
    const user = await User.findById(req.user.userId).select('-password').lean();
    if(!user) return res.status(404).json({ error: 'Not found' });
    const Item = require('../models/Item');
    const Donation = require('../models/Donation');
    const Mission = require('../models/Mission');
    const items = await Item.find({ owner: user._id }).sort({ createdAt: -1 });
    const donations = await Donation.find({ donor: user._id }).sort({ createdAt: -1 });
    const missions = await Mission.find({ reporter: user._id }).sort({ createdAt: -1 });
    res.json({ ...user, items, donations, missions });
  }catch(e){ next(e); }
});

module.exports = router;
