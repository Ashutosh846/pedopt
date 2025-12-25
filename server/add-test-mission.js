require('dotenv').config();
const mongoose = require('mongoose');
const Mission = require('./src/models/Mission');
const User = require('./src/models/User');

async function addTestMission() {
  try {
    // Connect to database
    const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/pedopt';
    console.log('Connecting to:', dbUri);
    await mongoose.connect(dbUri);
    console.log('✅ Connected to MongoDB');

    // Find or create a test user
    let testUser = await User.findOne({ email: 'test@example.com' });
    if (!testUser) {
      testUser = await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: '$2b$10$hashedpassword123' // dummy hashed password
      });
      console.log('✅ Created test user:', testUser._id);
    } else {
      console.log('✅ Found existing test user:', testUser._id);
    }

    // Create a test mission
    const testMission = {
      title: 'Test Mission - Injured Dog',
      description: 'This is a test mission to verify database storage is working properly.',
      location: {
        type: 'Point',
        coordinates: [-74.0060, 40.7128] // NYC coordinates [longitude, latitude]
      },
      reporter: testUser._id,
      status: 'active'
    };

    console.log('Creating test mission...');
    const mission = await Mission.create(testMission);
    console.log('✅ Test mission created:', mission._id);

    // Verify by fetching all missions
    const allMissions = await Mission.find().populate('reporter', 'name');
    console.log(`✅ Total missions in database: ${allMissions.length}`);
    
    allMissions.forEach((m, i) => {
      console.log(`${i + 1}. ${m.title} (ID: ${m._id})`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
}

addTestMission();