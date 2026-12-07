const express = require('express');
const router = express.Router();
const alert = require('../components/alert');

router.get('/customers/:customerId/reminders', async (req, res) => {
  try {
    const customerId = Number(req.params.customerId);
    const reminders = await alert.getRemindersForCustomer(customerId);
    res.json(reminders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/reminders/:reminderId', async (req, res) => {
  try {
    const reminderId = Number(req.params.reminderId);
    const { status } = req.body; // 'Active' | 'Snoozed' | 'Dismissed'
    if (!['Active', 'Snoozed', 'Dismissed'].includes(status)) {
      return res.status(400).json({ error: 'status must be Active, Snoozed, or Dismissed' });
    }
    const reminder = await alert.updateReminderStatus(reminderId, status);
    if (!reminder) return res.status(404).json({ error: 'Reminder not found' });
    res.json(reminder);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/jobs/run-alerts', async (req, res) => {
  try {
    const result = await alert.runReplenishmentAlerts();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
