
const mongoose = require('mongoose');

const aqiForecastSchema = new mongoose.Schema({
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true,
    },
    coordinates: {
      type: [Number],
      required: true,
    },
  },
  forecast: [
    {
      dt: Number,
      aqi: Number,
      components: {
        co: Number,
        no: Number,
        no2: Number,
        o3: Number,
        so2: Number,
        pm2_5: Number,
        pm10: Number,
        nh3: Number,
      },
    },
  ],
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

aqiForecastSchema.index({ location: '2dsphere' });

const AqiForecast = mongoose.model('AqiForecast', aqiForecastSchema);

module.exports = AqiForecast;
