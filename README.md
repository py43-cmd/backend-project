
# Delhi Air AI Backend

This is the backend for the Delhi Air AI application. It provides APIs for fetching air quality data, finding safe routes, and user authentication.

## Features

- Fetch current and forecast air quality data for any location.
- Get a breakdown of pollutants contributing to the AQI.
- Find the safest route between two points based on air quality.
- User authentication with JWT.

## API Endpoints

### Authentication

- `POST /api/auth/signup`: Create a new user.
- `POST /api/auth/login`: Login an existing user.

### Air Quality

- `GET /api/aqi/current`: Get the current AQI for a location (defaults to Delhi). Can use `lat` and `lon` query parameters.
- `GET /api/aqi/forecast`: Get the AQI forecast for a location (defaults to Delhi). Can use `lat` and `lon` query parameters.
- `GET /api/aqi/source-breakdown`: Get a breakdown of pollutants for a location (defaults to Delhi). Can use `lat` and `lon` query parameters.

### Safe Route

- `POST /api/routes/safe`: Find the safest route between two points. Requires authentication. Send start and end coordinates in the request body.

## Setup and Running

1.  **Install dependencies:**
    ```bash
    npm install
    ```
2.  **Configure API keys and secrets:**
    - Open `src/config/config.js` and replace the placeholder values for `JWT_SECRET`, `OPENWEATHERMAP_API_KEY`, and `OPENROUTESERVICE_API_KEY` with your actual keys and secrets.
3.  **Start the server:**
    ```bash
    npm start
    ```
    The server will start on `http://localhost:3000`.

