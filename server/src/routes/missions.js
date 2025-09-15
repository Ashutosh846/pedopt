const express = require('express');
const Mission = require('../models/Mission');
const authRequired = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res, next) => {
  try{
    const missions = await Mission.find().sort({ createdAt: -1 }).populate('reporter', 'name');
    res.json(missions);
  }catch(e){ next(e); }
});

router.post('/', authRequired, async (req, res, next) => {
  try{
    const { title, description, imageUrl } = req.body;
    if(!title || !description) return res.status(400).json({ error: 'Title and description required' });
    const m = await Mission.create({ title, description, imageUrl, reporter: req.user.userId });
    res.status(201).json(m);
  }catch(e){ next(e); }
});

module.exports = router;
