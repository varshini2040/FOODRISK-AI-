const mongoose = require('mongoose');

const PredictionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  foodCategory: {
    type: String,
    required: true,
  },
  foodItem: String,
  purchaseDate: {
    type: Date,
  },
  expiryDate: {
    type: Date,
  },
  humidity: Number,
  packageOpened: { type: String, enum: ['Yes', 'No'] },
  visibleSpoilageSigns: String,
  storageCondition: {
    type: String,
    required: true,
  },
  packagingType: {
    type: String,
    required: true,
  },
  storageTemperature: {
    type: Number,
    required: true,
  },
  transportationTime: {
    type: Number,
    required: true,
  },
  spoilageSensitivity: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    required: true,
  },
  previousTemperatureAbuse: {
    type: String,
    enum: ['Yes', 'No'],
    required: true,
  },
  riskScore: {
    type: Number,
    required: true,
  },
  riskLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    required: true,
  },
  handlingScore: {
    type: Number,
    min: 0,
    max: 10,
  },
  recommendations: [String],
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

// Index for faster queries
PredictionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Prediction', PredictionSchema);
