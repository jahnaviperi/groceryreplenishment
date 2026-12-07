const express = require('express');
const router = express.Router();
const integration = require('../components/integration');

router.post('/integrations/purchase-history', async (req, res) => {
  try {
    const feed = Array.isArray(req.body) ? req.body : req.body.feed || [];
    const result = await integration.importPurchaseHistory(feed);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/integrations/sync-catalog', async (req, res) => {
  try {
    const catalogFeed = req.body.catalog || [];
    const promotionFeed = req.body.promotions || [];
    const result = await integration.syncCatalogAndPromotions(catalogFeed, promotionFeed);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
