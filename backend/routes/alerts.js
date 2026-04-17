const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const protect = require('../middleware/auth');
const Alert = require('../models/Alert');

// @route GET /api/alerts
// Get recent alerts
router.get('/', protect, async (req, res) => {
  try {
    const { limit = 50, resolved } = req.query;
    const where = {};
    
    if (resolved !== undefined) {
      where.resolved = resolved === 'true';
    }
    
    const alerts = await Alert.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
    });

    res.json({ success: true, count: alerts.length, alerts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route GET /api/alerts/active
// Get unresolved alerts
router.get('/active', protect, async (req, res) => {
  try {
    const alerts = await Alert.findAll({
      where: { resolved: false },
      order: [['createdAt', 'DESC']],
    });

    res.json({ success: true, count: alerts.length, alerts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route POST /api/alerts
// Create new alert
router.post('/', protect, async (req, res) => {
  try {
    const { type, message, value, threshold } = req.body;
    
    if (!type || !message || value === undefined) {
      return res.status(400).json({ error: 'Missing required fields: type, message, value' });
    }

    const alert = await Alert.create({
      type,
      message,
      value,
      threshold: threshold || 80,
    });

    res.status(201).json({ success: true, alert });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route PATCH /api/alerts/:id/resolve
// Mark alert as resolved
router.patch('/:id/resolve', protect, async (req, res) => {
  try {
    const alert = await Alert.findByPk(req.params.id);
    
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    await alert.update({
      resolved: true,
      resolvedAt: new Date(),
    });

    res.json({ success: true, alert });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route DELETE /api/alerts/:id
// Delete alert
router.delete('/:id', protect, async (req, res) => {
  try {
    const alert = await Alert.findByPk(req.params.id);
    
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    await alert.destroy();
    res.json({ success: true, message: 'Alert deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
