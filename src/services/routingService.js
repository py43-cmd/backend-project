
const Openrouteservice = require('openrouteservice-js');

const config = require('../config/config');

const API_KEY = config.OPENROUTESERVICE_API_KEY;

const ors = new Openrouteservice({ api_key: API_KEY });

const getRoutes = async (start, end) => {
  try {
    const response = await ors.directions({
      coordinates: [[start.lon, start.lat], [end.lon, end.lat]],
      profile: 'driving-car',
      format: 'geojson',
      alternative_routes: {
        target_count: 3,
        weight_factor: 1.5,
        share_factor: 0.6
      }
    });
    return response;
  } catch (error) {
    console.error('Error fetching routes:', error);
    throw error;
  }
};

module.exports = {
  getRoutes,
};
