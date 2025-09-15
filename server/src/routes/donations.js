const express = require('express');
const Donation = require('../models/Donation');
const authRequired = require('../middleware/auth');
const router = express.Router();

router.post('/', authRequired, async (req, res, next) => {
  try{
    const { amount, message } = req.body;
    if(!amount || Number(amount) <= 0) return res.status(400).json({ error: 'Amount must be > 0' });
    const d = await Donation.create({ amount: Number(amount), message, donor: req.user.userId });
    res.status(201).json(d);
  }catch(e){ next(e); }
});

router.get('/', authRequired, async (req, res, next) => {
  try{
    const list = await Donation.find({ donor: req.user.userId }).sort({ createdAt: -1 });
    res.json(list);
  }catch(e){ next(e); }
});

module.exports = router;
