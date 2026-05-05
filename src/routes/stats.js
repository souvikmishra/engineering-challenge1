const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const { mean } = require('../utils/stats');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../data/items.json');

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf-8');
    const items = JSON.parse(raw);
    const stats = {
      total: items.length,
      averagePrice: mean(items.map((i) => i.price)),
    };

    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
