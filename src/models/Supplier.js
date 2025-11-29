const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Supplier name is required'],
    trim: true,
    minlength: [3, 'Supplier name must be at least 3 characters'],
    maxlength: [100, 'Supplier name cannot exceed 100 characters']
  },
  contact: {
    type: String,
    required: [true, 'Contact information is required'],
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },
  phone: {
    type: String,
    trim: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Index for faster queries
supplierSchema.index({ name: 'text' });

module.exports = mongoose.model('Supplier', supplierSchema);
