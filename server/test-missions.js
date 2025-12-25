require('dotenv').config();
const mongoose = require('mongoose');
const Mission = require('./src/models/Mission');
const User = require('./src/models/User');

async function addTestMissions() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pedopt');
    console.log('Connected to MongoDB');

    // Find or create a test user
    let testUser = await User.findOne({ email: 'test@example.com' });
    if (!testUser) {
      testUser = await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'hashedpassword123'
      });
      console.log('Created test user');
    }

    // Check if missions already exist
    const existingMissions = await Mission.countDocuments();
    if (existingMissions > 0) {
      console.log(`${existingMissions} missions already exist in database`);
      return;
    }

    // Create sample missions
    const sampleMissions = [
      {
        title: 'Injured Dog Near Park',
        description: 'Small dog with injured leg spotted near Central Park. Appears friendly but scared.',
        location: {
          type: 'Point',
          coordinates: [-74.0060, 40.7128] // NYC coordinates
        },
        reporter: testUser._id,
        status: 'active'
      },
      {
        title: 'Stray Cat Colony Needs Help',
        description: 'Multiple cats living under bridge, need food and medical attention.',
        location: {
          type: 'Point',
          coordinates: [-74.0100, 40.7200]
        },
        reporter: testUser._id,
        status: 'active'
      },
      {
        title: 'Lost Puppy Found',
        description: 'Golden retriever puppy found wandering in residential area. Very friendly.',
        location: {
          type: 'Point',
          coordinates: [-74.0080, 40.7150]
        },
        reporter: testUser._id,
        status: 'active'
      }
    ];

    const createdMissions = await Mission.insertMany(sampleMissions);
    console.log(`Created ${createdMissions.length} test missions`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

addTestMissions();