const Prediction = require('../models/Prediction');
const axios = require('axios');

const localPrediction = ({ storageTemperature, transportationTime, spoilageSensitivity, packagingType, previousTemperatureAbuse, handlingScore }) => {
  const temperatureRisk = Math.max(0, Number(storageTemperature) - 2) * 5;
  const handlingRisk = (10 - Number(handlingScore || 7)) * 4;
  const transportRisk = Number(transportationTime) * 4;
  const sensitivityRisk = spoilageSensitivity === 'High' ? 22 : spoilageSensitivity === 'Medium' ? 12 : 4;
  const packagingRisk = ['Opened', 'Loose', 'Open'].includes(packagingType) ? 12 : 0;
  const abuseRisk = previousTemperatureAbuse === 'Yes' ? 18 : 0;
  const riskScore = Math.min(95, Math.max(8, Math.round(temperatureRisk + handlingRisk + transportRisk + sensitivityRisk + packagingRisk + abuseRisk)));
  const riskLevel = riskScore >= 70 ? 'High' : riskScore >= 40 ? 'Medium' : 'Low';
  const recommendations = riskLevel === 'High'
    ? ['Consume soon', 'Store in colder temperature', 'Check for signs of spoilage', 'Avoid temperature fluctuations']
    : riskLevel === 'Medium'
      ? ['Use within the next few days', 'Keep sealed packaging', 'Monitor quality daily', 'Avoid warm storage']
      : ['Storage looks acceptable', 'Keep checking expiry date', 'Maintain proper temperature', 'Plan purchases carefully'];

  return { riskScore, riskLevel, recommendations };
};

// @desc    Create Prediction
// @route   POST /api/predictions
exports.createPrediction = async (req, res) => {
  try {
    const {
      foodCategory,
      foodItem,
      purchaseDate,
      expiryDate,
      storageCondition,
      packagingType,
      storageTemperature,
      transportationTime,
      spoilageSensitivity,
      previousTemperatureAbuse,
      handlingScore,
      humidity,
      packageOpened,
      visibleSpoilageSigns
    } = req.body;

    let predictionResult;
    try {
      const mlResponse = await axios.post(`${process.env.ML_SERVICE_URL}/predict`, {
        foodCategory,
        storageCondition,
        packagingType,
        storageTemperature,
        transportationTime,
        spoilageSensitivity,
        previousTemperatureAbuse
      }, { timeout: 5000 });
      predictionResult = mlResponse.data;
    } catch (mlError) {
      // The web app remains usable when the optional Python ML service is offline.
      console.warn(`ML service unavailable; using local risk calculation: ${mlError.code || mlError.message}`);
      predictionResult = localPrediction(req.body);
    }

    const { riskScore, riskLevel, recommendations } = predictionResult;

    // Save prediction to database
    const prediction = await Prediction.create({
      userId: req.userId,
      foodCategory,
      foodItem,
      purchaseDate,
      expiryDate,
      storageCondition,
      packagingType,
      storageTemperature,
      transportationTime,
      spoilageSensitivity,
      previousTemperatureAbuse,
      humidity,
      packageOpened,
      visibleSpoilageSigns,
      riskScore,
      riskLevel,
      handlingScore: Number(handlingScore),
      recommendations
    });

    res.status(201).json({
      success: true,
      prediction,
      result: {
        riskScore,
        riskLevel,
        handlingScore: Number(handlingScore),
        recommendations
      }
    });
  } catch (error) {
    console.error('Prediction Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get User Predictions
// @route   GET /api/predictions
exports.getPredictions = async (req, res) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    const skip = (page - 1) * limit;

    const filter = req.userId ? { userId: req.userId } : {};
    const predictions = await Prediction.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Prediction.countDocuments(filter);

    // Get statistics
    const stats = await Prediction.aggregate([
      { $match: filter },
      { $group: {
        _id: '$riskLevel',
        count: { $sum: 1 }
      }}
    ]);

    const riskDistribution = {
      High: 0,
      Medium: 0,
      Low: 0
    };
    stats.forEach(stat => {
      riskDistribution[stat._id] = stat.count;
    });

    res.json({
      success: true,
      predictions,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      riskDistribution,
      totalPredictions: total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get Prediction by ID
// @route   GET /api/predictions/:id
exports.getPredictionById = async (req, res) => {
  try {
    const filter = { _id: req.params.id };
    if (req.userId) filter.userId = req.userId;
    const prediction = await Prediction.findOne(filter);

    if (!prediction) {
      return res.status(404).json({ message: 'Prediction not found' });
    }

    res.json({ success: true, prediction });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get Dashboard Stats
// @route   GET /api/predictions/stats/dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const filter = req.userId ? { userId: req.userId } : {};
    const totalPredictions = await Prediction.countDocuments(filter);

    const riskCounts = await Prediction.aggregate([
      { $match: filter },
      { $group: {
        _id: '$riskLevel',
        count: { $sum: 1 }
      }}
    ]);

    const distribution = {
      High: 0,
      Medium: 0,
      Low: 0
    };
    riskCounts.forEach(item => {
      distribution[item._id] = item.count;
    });

    // Recent predictions (last 5)
    const recentPredictions = await Prediction.find(filter)
      .sort({ createdAt: -1 })
      .limit(5);

    // Average handling score
    const avgHandling = await Prediction.aggregate([
      { $match: filter },
      { $group: {
        _id: null,
        average: { $avg: '$handlingScore' }
      }}
    ]);

    res.json({
      success: true,
      stats: {
        totalPredictions,
        highRisk: distribution.High,
        mediumRisk: distribution.Medium,
        lowRisk: distribution.Low,
        riskDistribution: distribution,
        averageHandlingScore: avgHandling[0]?.average || 0,
        recentPredictions
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
