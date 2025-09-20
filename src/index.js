
const express = require('express');
const fs = require('fs');
const path = require('path');
const weatherService = require('./services/weatherService');
const routingService = require('./services/routingService');
const authService = require('./services/authService');
const auth = require('./middleware/auth');

const connectDB = require('./config/database');

// Connect to MongoDB
connectDB();

const cors = require('cors');

const app = express();

const corsOptions = {
  origin: ['https://delhiair-ai.netlify.app', 'http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'],
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
const port = process.env.PORT || 3000;

app.use(express.json());

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

const DELHI_LAT = 28.6139;
const DELHI_LON = 77.2090;

// Helper function to get pollution score for a route
const getRoutePollutionScore = async (coordinates) => {
  let totalAqi = 0;
  const samples = 10;
  const step = Math.floor(coordinates.length / samples);

  for (let i = 0; i < coordinates.length; i += step) {
    const lon = coordinates[i][0];
    const lat = coordinates[i][1];
    const data = await weatherService.getAirPollutionData(lat, lon);
    totalAqi += data.list[0].main.aqi;
  }

  return totalAqi / samples;
};

// Auth routes
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    const token = await authService.signup(email, password);
    res.json({ token });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const token = await authService.login(email, password);
    res.json({ token });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

const AqiData = require('./models/aqiDataModel');

app.get('/api/aqi/current', async (req, res) => {
  try {
    const lat = req.query.lat || DELHI_LAT;
    const lon = req.query.lon || DELHI_LON;

    // Check for recent data in the database
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    const recentData = await AqiData.findOne({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lon, lat],
          },
          $maxDistance: 1000, // 1 km
        },
      },
      timestamp: { $gte: thirtyMinutesAgo },
    });

    if (recentData) {
      return res.json(recentData);
    }

    // If no recent data, fetch from API
    const data = await weatherService.getAirPollutionData(lat, lon);
    const newAqiData = new AqiData({
      location: {
        type: 'Point',
        coordinates: [lon, lat],
      },
      aqi: data.list[0].main.aqi,
      components: data.list[0].components,
    });
    await newAqiData.save();

    res.json(newAqiData);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch current AQI data' });
  }
});

const AqiForecast = require('./models/aqiForecastModel');

app.get('/api/aqi/forecast', async (req, res) => {
  try {
    const lat = req.query.lat || DELHI_LAT;
    const lon = req.query.lon || DELHI_LON;

    // Check for recent data in the database
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    const recentData = await AqiForecast.findOne({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lon, lat],
          },
          $maxDistance: 1000, // 1 km
        },
      },
      timestamp: { $gte: thirtyMinutesAgo },
    });

    if (recentData) {
      return res.json(recentData);
    }

    // If no recent data, fetch from API
    const data = await weatherService.getAirPollutionForecastData(lat, lon);
    const newAqiForecast = new AqiForecast({
      location: {
        type: 'Point',
        coordinates: [lon, lat],
      },
      forecast: data.list.map(item => ({
        dt: item.dt,
        aqi: item.main.aqi,
        components: item.components,
      })),
    });
    await newAqiForecast.save();

    res.json(newAqiForecast);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch AQI forecast data' });
  }
});

app.get('/api/aqi/source-breakdown', async (req, res) => {
  try {
    const lat = req.query.lat || DELHI_LAT;
    const lon = req.query.lon || DELHI_LON;

    const latestData = await AqiData.findOne({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lon, lat],
          },
          $maxDistance: 1000, // 1 km
        },
      },
    }).sort({ timestamp: -1 });

    if (latestData) {
      return res.json(latestData.components);
    }

    // If no data in DB, fetch from API
    const data = await weatherService.getAirPollutionData(lat, lon);
    res.json(data.list[0].components);

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch AQI source breakdown' });
  }
});

app.post('/api/routes/safe', auth, async (req, res) => {
  try {
    const { start, end } = req.body;
    const routes = await routingService.getRoutes(start, end);

    let safestRoute = null;
    let lowestScore = Infinity;

    for (const route of routes.features) {
      const score = await getRoutePollutionScore(route.geometry.coordinates);
      if (score < lowestScore) {
        lowestScore = score;
        safestRoute = route;
      }
    }

    res.json(safestRoute);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch routes' });
  }
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
