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
    const AdoptionRequest = require('../models/AdoptionRequest');
    
    // Get user's activities with populated data
    const items = await Item.find({ owner: user._id }).sort({ createdAt: -1 }).limit(10);
    const donations = await Donation.find({ owner: user._id }).sort({ createdAt: -1 }).limit(10);
    const missions = await Mission.find({ reporter: user._id }).sort({ createdAt: -1 }).limit(10);
    
    // Get adoption requests (both sent and received)
    const sentRequests = await AdoptionRequest.find({ adopter: user._id })
      .populate('pet', 'name type image')
      .populate('owner', 'name')
      .sort({ createdAt: -1 }).limit(10);
      
    const receivedRequests = await AdoptionRequest.find({ owner: user._id })
      .populate('pet', 'name type image')
      .populate('adopter', 'name email')
      .sort({ createdAt: -1 }).limit(10);
    
    // Calculate statistics
    const stats = {
      totalDonations: await Donation.countDocuments({ owner: user._id }),
      totalMissions: await Mission.countDocuments({ reporter: user._id }),
      totalItems: await Item.countDocuments({ owner: user._id }),
      totalSentRequests: await AdoptionRequest.countDocuments({ adopter: user._id }),
      totalReceivedRequests: await AdoptionRequest.countDocuments({ owner: user._id }),
      recentActivity: {
        donations: donations.length,
        missions: missions.length,
        items: items.length,
        adoptionRequests: sentRequests.length + receivedRequests.length
      },
      joinedDate: user.createdAt,
      lastActive: new Date()
    };
    
    res.json({ 
      ...user, 
      items, 
      donations, 
      missions, 
      sentRequests,
      receivedRequests,
      stats 
    });
  }catch(e){ next(e); }
});

router.put('/update', authRequired, async (req, res, next) => {
  try {
    const { name, phone, address, city, state, zipCode, dateOfBirth } = req.body;
    
    const updateData = {};
    if (name && name.trim()) updateData.name = name.trim();
    if (phone) updateData.phone = phone.trim();
    if (address) updateData.address = address.trim();
    if (city) updateData.city = city.trim();
    if (state) updateData.state = state.trim();
    if (zipCode) updateData.zipCode = zipCode.trim();
    if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth);
    
    const updatedUser = await User.findByIdAndUpdate(
      req.user.userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(updatedUser);
  } catch (e) {
    console.error('Profile update error:', e);
    next(e);
  }
});

// Get user activity summary
router.get('/activity', authRequired, async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const Donation = require('../models/Donation');
    const Mission = require('../models/Mission');
    
    const [donations, missions] = await Promise.all([
      Donation.find({ owner: userId }).sort({ createdAt: -1 }),
      Mission.find({ reporter: userId }).sort({ createdAt: -1 })
    ]);
    
    const activitySummary = {
      totalDonations: donations.length,
      totalMissions: missions.length,
      recentDonations: donations.slice(0, 5),
      recentMissions: missions.slice(0, 5),
      monthlyStats: getMonthlyStats(donations, missions)
    };
    
    res.json(activitySummary);
  } catch (e) {
    next(e);
  }
});

// Helper function for monthly statistics
function getMonthlyStats(donations, missions) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  const thisMonthDonations = donations.filter(d => {
    const date = new Date(d.createdAt);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  }).length;
  
  const thisMonthMissions = missions.filter(m => {
    const date = new Date(m.createdAt);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  }).length;
  
  return {
    donations: thisMonthDonations,
    missions: thisMonthMissions,
    total: thisMonthDonations + thisMonthMissions
  };
}

module.exports = router;
