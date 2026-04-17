const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const protect = require('../middleware/auth');
const Metric = require('../models/Metric');

// @route GET /api/metrics
// Get historical metrics with optional time filter
router.get('/', protect, async (req, res) => {
  try {
    const { hours = 1 } = req.query;
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    const metrics = await Metric.findAll({
      where: {
        recordedAt: {
          [Op.gte]: since,
        },
      },
      order: [['recordedAt', 'DESC']],
      limit: 500,
    });

    res.json({ success: true, count: metrics.length, metrics });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route GET /api/metrics/summary
// Get spike summary stats
router.get('/summary', protect, async (req, res) => {
  try {
    const { sequelize } = require('../config/db');
    const { QueryTypes } = require('sequelize');

    const total = await Metric.count();
    const spikes = await Metric.count({ where: { isSpiking: true } });
    
    const stats = await sequelize.query(
      'SELECT AVG(cpuLoad) as avgCpu, MAX(cpuLoad) as maxCpu FROM Metrics',
      { type: QueryTypes.SELECT }
    );

    res.json({
      success: true,
      summary: {
        totalRecords: total,
        totalSpikes: spikes,
        avgCpuLoad: parseFloat(stats[0]?.avgCpu || 0).toFixed(2),
        maxCpuLoad: parseFloat(stats[0]?.maxCpu || 0).toFixed(2),
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route GET /api/metrics/spikes
// Get only spike events
router.get('/spikes', protect, async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    
    const spikes = await Metric.findAll({
      where: { isSpiking: true },
      order: [['recordedAt', 'DESC']],
      limit: parseInt(limit),
    });

    res.json({ success: true, count: spikes.length, spikes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route DELETE /api/metrics
// Clear all metrics
router.delete('/', protect, async (req, res) => {
  try {
    await Metric.destroy({ where: {} });
    res.json({ success: true, message: 'All metrics cleared' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
