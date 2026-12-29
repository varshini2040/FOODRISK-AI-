const express = require('express');
const router = express.Router();
const { optionalProtect } = require('../middleware/auth');
const {
  createPrediction,
  getPredictions,
  getPredictionById,
  getDashboardStats
} = require('../controllers/predictionController');

router.use(optionalProtect);

router.post('/', createPrediction);
router.get('/', getPredictions);
router.get('/stats/dashboard', getDashboardStats);
router.get('/:id', getPredictionById);

module.exports = router;
