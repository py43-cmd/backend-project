
const mongoose = require('mongoose');
const connectDB = require('../src/config/database');
const openaqService = require('../src/services/openaqService');
const AqiData = require('../src/models/aqiDataModel');

const ingestData = async () => {
  try {
    await connectDB();
    console.log('Fetching data from OpenAQ...');
    const data = await openaqService.getLatestDataForCity('Delhi');

    if (!data.results || data.results.length === 0) {
      console.log('No data found for Delhi on OpenAQ');
      return;
    }

    console.log(`Found ${data.results.length} locations in Delhi`);

    for (const result of data.results) {
      for (const measurement of result.measurements) {
        const aqiData = {
          location: {
            type: 'Point',
            coordinates: [result.coordinates.longitude, result.coordinates.latitude],
          },
          // OpenAQ does not provide a single AQI value, so we store the individual components.
          // We can calculate the AQI later if needed.
          components: {
            [measurement.parameter]: measurement.value,
          },
          timestamp: measurement.lastUpdated,
        };

        // We can use updateOne with upsert to avoid creating duplicate entries
        await AqiData.updateOne(
          { 
            'location.coordinates': aqiData.location.coordinates,
            timestamp: aqiData.timestamp,
          },
          { $set: aqiData },
          { upsert: true }
        );
      }
    }

    console.log('Data ingestion complete');
  } catch (error) {
    console.error('Error during data ingestion:', error);
  } finally {
    mongoose.disconnect();
  }
};

ingestData();
