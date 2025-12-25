const express = require('express');
const Mission = require('../models/Mission');
const authRequired = require('../middleware/auth');
const router = express.Router();

// ✅ GET all missions
router.get('/', async (req, res, next) => {
  try {
    console.log('Fetching all missions...');
    const missions = await Mission.find()
      .sort({ createdAt: -1 })
      .populate('reporter', 'name');
    console.log(`Found ${missions.length} missions`);
    res.json(missions);
  } catch (e) {
    console.error('Error fetching missions:', e);
    next(e);
  }
});

// ✅ POST a new mission
router.post('/', authRequired, async (req, res, next) => {
  try {
    console.log('Creating new mission with data:', req.body);
    console.log('User ID:', req.user.userId);
    
    const { title, description, imageUrl, imageId, location } = req.body;

    // Enhanced validation
    if (!title || !description) {
      console.log('Validation failed: Missing title or description');
      return res.status(400).json({ error: 'Title and description are required' });
    }

    if (!location || !Array.isArray(location.coordinates) || location.coordinates.length !== 2) {
      console.log('Validation failed: Invalid location data:', location);
      return res.status(400).json({ error: 'Valid location coordinates are required [longitude, latitude]' });
    }

    // Sanitize inputs
    const sanitizedTitle = title.toString().trim().substring(0, 100);
    const sanitizedDescription = description.toString().trim().substring(0, 1000);
    
    // Validate coordinates
    const [lng, lat] = location.coordinates;
    if (typeof lng !== 'number' || typeof lat !== 'number' || 
        lng < -180 || lng > 180 || lat < -90 || lat > 90) {
      console.log('Validation failed: Invalid coordinates:', lng, lat);
      return res.status(400).json({ error: 'Invalid coordinates range' });
    }

    const missionData = {
      title: sanitizedTitle,
      description: sanitizedDescription,
      imageUrl: imageUrl ? imageUrl.toString().trim() : undefined,
      imageId: imageId ? imageId.toString().trim() : undefined,
      location: {
        type: 'Point',
        coordinates: [lng, lat],
      },
      reporter: req.user.userId,
    };
    
    console.log('Creating mission with data:', missionData);
    
    const mission = await Mission.create(missionData);
    
    console.log('Mission created successfully:', mission._id);
    
    // Populate the reporter data before sending response
    const populatedMission = await Mission.findById(mission._id).populate('reporter', 'name');
    
    res.status(201).json(populatedMission);
  } catch (e) {
    console.error('Error creating mission:', e);
    next(e);
  }
});



module.exports = router;
