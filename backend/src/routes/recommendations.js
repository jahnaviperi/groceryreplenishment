const express = require('express');
const router = express.Router();
const recommendation = require('../components/recommendation');

router.get('/customers/:customerId/recommendations', async (req, res) => {
  try {
    const customerId = Number(req.params.customerId);
    const filter = req.query.filter || 'all'; // all | frequently_bought | expiring_soon
    const recs = await recommendation.getRecommendationsForCustomer(customerId, filter);
    res.json(recs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/jobs/run-recommendations/:customerId', async (req, res) => {
  try {
    const customerId = Number(req.params.customerId);
    const result = await recommendation.runRecommendationEngine(customerId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
