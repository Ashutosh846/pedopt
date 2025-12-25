const express = require('express');
const PetDonation = require('../models/Donation');
const AdoptionRequest = require('../models/AdoptionRequest');
const authRequired = require('../middleware/auth');
const router = express.Router();

// 📌 Add a Pet for Donation
router.post('/', authRequired, async (req, res, next) => {
  try {
    console.log('Donation request received:', { ...req.body, image: req.body.image ? 'base64 data present' : 'no image' });
    
    const { name, description, type, image } = req.body;

    // Enhanced validation
    if (!name || !description || !type) {
      return res.status(400).json({ error: 'Name, description, and type are required' });
    }

    // Sanitize inputs
    const sanitizedName = name.toString().trim().substring(0, 100);
    const sanitizedDescription = description.toString().trim().substring(0, 500);
    const sanitizedType = type.toString().trim().toLowerCase();
    
    // Validate type
    const allowedTypes = ['dog', 'cat', 'bird', 'other'];
    if (!allowedTypes.includes(sanitizedType)) {
      return res.status(400).json({ error: 'Invalid pet type' });
    }

    let imageUrl = null;
    
    // Handle image - can be URL or base64
    if (image) {
      const imageStr = image.toString().trim();
      
      // Check if it's a base64 image
      if (imageStr.startsWith('data:image/')) {
        // Store base64 directly in database for now
        imageUrl = imageStr;
        console.log('Storing base64 image');
      } else if (imageStr.match(/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i)) {
        // It's a URL
        imageUrl = imageStr;
        console.log('Storing image URL');
      } else {
        return res.status(400).json({ error: 'Invalid image format' });
      }
    } else {
      // Use default image if none provided
      imageUrl = 'https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=800&auto=format&fit=crop';
    }

    // Save pet donation entry
    const pet = await PetDonation.create({
      name: sanitizedName,
      description: sanitizedDescription,
      type: sanitizedType,
      image: imageUrl,
      owner: req.user.userId
    });

    console.log('Pet donation created:', pet._id);
    
    // Populate owner info before sending response
    const populatedPet = await PetDonation.findById(pet._id).populate('owner', 'name');
    
    res.status(201).json(populatedPet);
  } catch (e) {
    console.error('Donation creation error:', e);
    next(e);
  }
});

// 📌 Get all donated pets
router.get('/', async (req, res, next) => {
  try {
    const pets = await PetDonation.find()
      .populate('owner', 'name')
      .sort({ createdAt: -1 })
      .limit(50);
    
    // Ensure we always return an array
    const result = Array.isArray(pets) ? pets : [];
    console.log(`Returning ${result.length} donations`);
    res.json(result);
  } catch (e) {
    console.error('Error fetching donations:', e);
    // Return empty array on error to prevent frontend crashes
    res.json([]);
  }
});

// 📌 Get single pet by ID
router.get('/:id', async (req, res, next) => {
  try {
    const pet = await PetDonation.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('adopter', 'name email');
    
    if (!pet) {
      return res.status(404).json({ error: 'Pet not found' });
    }
    
    res.json(pet);
  } catch (e) {
    if (e.name === 'CastError') {
      return res.status(404).json({ error: 'Pet not found' });
    }
    next(e);
  }
});

// 📌 Submit adoption request
router.post('/:id/adopt', authRequired, async (req, res, next) => {
  try {
    const { message, phone, address, experience } = req.body;
    const petId = req.params.id;
    
    // Validate input
    if (!message || !phone || !address || !experience) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    // Check if pet exists
    const pet = await PetDonation.findById(petId);
    if (!pet) {
      return res.status(404).json({ error: 'Pet not found' });
    }
    
    // Check if user is trying to adopt their own pet
    if (pet.owner.toString() === req.user.userId) {
      return res.status(400).json({ error: 'You cannot adopt your own pet' });
    }
    
    // Check if user already has a pending request for this pet
    const existingRequest = await AdoptionRequest.findOne({
      pet: petId,
      adopter: req.user.userId,
      status: 'pending'
    });
    
    if (existingRequest) {
      return res.status(400).json({ error: 'You already have a pending request for this pet' });
    }
    
    // Create adoption request
    const adoptionRequest = await AdoptionRequest.create({
      pet: petId,
      adopter: req.user.userId,
      owner: pet.owner,
      message: message.trim(),
      phone: phone.trim(),
      address: address.trim(),
      experience: experience.trim()
    });
    
    res.status(201).json({ message: 'Adoption request submitted successfully', request: adoptionRequest });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
