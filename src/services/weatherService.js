
const axios = require('axios');

const config = require('../config/config');

const API_KEY = config.OPENWEATHERMAP_API_KEY;

const getAirPollutionData = async (lat, lon) => {
  try {
    const response = await axios.get(`http://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching air pollution data:', error);
    throw error;
  }
};

const getAirPollutionForecastData = async (lat, lon) => {
  try {
    const response = await axios.get(`http://api.openweathermap.org/data/2.5/air_pollution/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching air pollution forecast data:', error);
    throw error;
  }
};

module.exports = {
  getAirPollutionData,
  getAirPollutionForecastData,
};
