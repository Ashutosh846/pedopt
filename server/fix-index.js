require('dotenv').config();
const mongoose = require('mongoose');

async function fixIndexes() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pedopt';
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('users');
    
    // Drop the problematic mobile index
    try {
      await collection.dropIndex('mobile_1');
      console.log('Dropped mobile_1 index');
    } catch (e) {
      console.log('mobile_1 index not found or already dropped');
    }
    
    // List remaining indexes
    const indexes = await collection.indexes();
    console.log('Current indexes:', indexes.map(i => i.name));
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

fixIndexes();