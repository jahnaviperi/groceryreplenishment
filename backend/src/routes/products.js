const express = require('express');
const router = express.Router();
const { readData } = require('../data/storage');

router.get('/products', async (req, res) => {
  try {
    const data = await readData();
    res.json(data.Product || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/categories', async (req, res) => {
  try {
    const data = await readData();
    res.json(data.ProductCategory || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
