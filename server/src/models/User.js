const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true },
  googleId: { type: String, sparse: true },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  city: { type: String, trim: true },
  state: { type: String, trim: true },
  zipCode: { type: String, trim: true },
  dateOfBirth: { type: Date },
  role: { type: String, enum: ['user','admin'], default: 'user' }
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);
