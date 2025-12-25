const mongoose = require('mongoose');

const PetDonationSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    trim: true,
    maxlength: 100
  },
  description: { 
    type: String, 
    required: true, 
    trim: true,
    maxlength: 500
  },
  type: { 
    type: String, 
    required: true, 
    enum: ['dog', 'cat', 'bird', 'other'],
    lowercase: true
  },
  image: { 
    type: String, 
    required: true,
    validate: {
      validator: function(v) {
        // Accept URLs or base64 data URLs
        return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v) || 
               /^data:image\/(jpeg|jpg|png|gif|webp);base64,/.test(v);
      },
      message: 'Invalid image format - must be URL or base64 data URL'
    }
  },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  adopter: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: {
    type: String,
    enum: ['available', 'pending', 'adopted'],
    default: 'available'
  }
}, { timestamps: true });


module.exports = mongoose.model('PetDonation', PetDonationSchema);
