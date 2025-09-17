const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Basic API endpoints
app.get('/api/v1/villages', (req, res) => {
  res.json({
    success: true,
    data: [
      {
        id: 1,
        name: 'Sample Village 1',
        state: 'Chhattisgarh',
        district: 'Bastar',
        population: 1200,
        latitude: 19.0760,
        longitude: 82.0276
      },
      {
        id: 2,
        name: 'Sample Village 2',
        state: 'Odisha',
        district: 'Koraput',
        population: 800,
        latitude: 18.8067,
        longitude: 82.7104
      }
    ]
  });
});

app.get('/api/v1/dashboard', (req, res) => {
  res.json({
    success: true,
    data: {
      totalVillages: 4,
      totalClaims: 156,
      approvedClaims: 98,
      pendingClaims: 45,
      rejectedClaims: 13,
      totalAssets: 89
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
