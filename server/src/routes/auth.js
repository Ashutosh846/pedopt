const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const router = express.Router();

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

router.post('/register', async (req, res, next) => {
  try {
    const { email, password, name, phone, address, city, state, zipCode, dateOfBirth } = req.body;
    
    if(!email || !password || !name) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    
    // Validate phone number format if provided
    if(phone && !/^[\d\s\-\+\(\)]{10,15}$/.test(phone.replace(/\s/g, ''))) {
      return res.status(400).json({ error: 'Invalid phone number format' });
    }
    
    const exists = await User.findOne({ email });
    if(exists) return res.status(409).json({ error: 'Email already registered' });
    
    const hashed = await bcrypt.hash(password, 10);
    
    const userData = {
      email: email.toLowerCase().trim(),
      password: hashed,
      name: name.trim(),
      phone: phone?.trim(),
      address: address?.trim(),
      city: city?.trim(),
      state: state?.trim(),
      zipCode: zipCode?.trim(),
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined
    };
    
    const user = await User.create(userData);
    res.status(201).json({ 
      id: user._id, 
      email: user.email, 
      name: user.name,
      phone: user.phone,
      city: user.city,
      state: user.state
    });
  } catch(e){ next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if(!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const user = await User.findOne({ email });
    if(!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if(!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ userId: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  } catch(e){ next(e); }
});

// Google OAuth login
router.post('/google', async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'Google token required' });
    
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;
    
    let user = await User.findOne({ email });
    
    if (!user) {
      // Create new user
      user = await User.create({
        name,
        email,
        password: await bcrypt.hash(googleId, 10), // Use Google ID as password
        googleId
      });
    } else if (!user.googleId) {
      // Link existing account with Google
      user.googleId = googleId;
      await user.save();
    }
    
    const jwtToken = jwt.sign(
      { userId: user._id, email: user.email, role: user.role }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    res.json({ token: jwtToken });
  } catch (e) {
    console.error('Google auth error:', e);
    res.status(401).json({ error: 'Invalid Google token' });
  }
});

module.exports = router;
