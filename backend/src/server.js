const express = require('express');
const cors = require('cors');
const inventoryRoutes = require('./routes/inventory');
const alertsRoutes = require('./routes/alerts');
const recommendationsRoutes = require('./routes/recommendations');
const integrationRoutes = require('./routes/integration');
const productsRoutes = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api', inventoryRoutes);
app.use('/api', alertsRoutes);
app.use('/api', recommendationsRoutes);
app.use('/api', integrationRoutes);
app.use('/api', productsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'grocery-pantry-backend' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
