
const mongoose = require('mongoose');

const aqiDataSchema = new mongoose.Schema({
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
  aqi: {
    type: Number,
    required: true,
  },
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
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

aqiDataSchema.index({ location: '2dsphere' });

const AqiData = mongoose.model('AqiData', aqiDataSchema);

module.exports = AqiData;
