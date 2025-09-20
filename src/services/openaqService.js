
const axios = require('axios');

const getLatestDataForCity = async (city) => {
  try {
    const response = await axios.get(`https://api.openaq.org/v2/latest?city=${city}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching data from OpenAQ for city ${city}:`, error);
    throw error;
  }
};

module.exports = {
  getLatestDataForCity,
};
