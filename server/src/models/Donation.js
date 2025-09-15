const mongoose = require('mongoose');
const donationSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  message: { type: String },
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });
module.exports = mongoose.model('Donation', donationSchema);
