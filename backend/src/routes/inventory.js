const express = require('express');
const router = express.Router();
const inventory = require('../components/inventory');

router.get('/customers/:customerId/inventory', async (req, res) => {
  try {
    const customerId = Number(req.params.customerId);
    const items = await inventory.getInventoryForCustomer(customerId);
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/inventory', async (req, res) => {
  try {
    const { CustomerID, ProductID, Quantity } = req.body;
    if (CustomerID == null || ProductID == null || Quantity == null) {
      return res.status(400).json({ error: 'CustomerID, ProductID, and Quantity are required' });
    }
    const item = await inventory.addOrUpdatePantryItem({ CustomerID, ProductID, Quantity });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/inventory/:pantryItemId', async (req, res) => {
  try {
    const pantryItemId = Number(req.params.pantryItemId);
    const { LowStockThreshold, ExpirationDate } = req.body;
    const item = await inventory.setThresholdAndExpiry(pantryItemId, {
      LowStockThreshold,
      ExpirationDate,
    });
    if (!item) return res.status(404).json({ error: 'Pantry item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
