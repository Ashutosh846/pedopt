const express = require('express');
const Item = require('../models/Item');
const authRequired = require('../middleware/auth');
const router = express.Router();

// create (auth)
router.post('/', authRequired, async (req, res, next) => {
  try{
    const { title, description, imageUrl } = req.body;
    if(!title) return res.status(400).json({ error: 'Title required' });
    const item = await Item.create({ title, description, imageUrl, owner: req.user.userId });
    res.status(201).json(item);
  }catch(e){ next(e); }
});

// list my items
router.get('/', authRequired, async (req, res, next) => {
  try{
    const items = await Item.find({ owner: req.user.userId }).sort({ createdAt: -1 });
    res.json(items);
  }catch(e){ next(e); }
});

// public list
router.get('/public', async (req, res, next) => {
  try{
    const items = await Item.find().sort({ createdAt: -1 }).populate('owner', 'name');
    res.json(items);
  }catch(e){ next(e); }
});

module.exports = router;
