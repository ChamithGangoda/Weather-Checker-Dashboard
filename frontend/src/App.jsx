import React, { useState } from 'react';
import Forecast from './Forecast';

export default function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showForecast, setShowForecast] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!city.trim()) return;

    setLoading(true);
    setError(null);
    setWeather(null);

    try {
      const response = await fetch(`http://127.0.0.1:5000/api/weather?city=${encodeURIComponent(city)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setWeather(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (showForecast) {
    return <Forecast onBack={() => setShowForecast(false)} initialCity={city} />;
  }

  return (
    <div className="container">
      <div className="card">
        <div className="nav-bar">
          <button type="button" className="nav-link" onClick={() => setShowForecast(true)}>
            View 5-Day Forecast →
          </button>
        </div>

        <h1>Weather & Advice Dashboard</h1>

        <form onSubmit={handleSearch}>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city name..."
            required
            autoComplete="off"
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {error && <div className="error">{error}</div>}

        {weather && (
          <div className="result">
            <p><strong>Location:</strong> {weather.city}, {weather.country}</p>
            <p><strong>Local Time:</strong> {weather.local_time}</p>
            <p><strong>Temperature:</strong> {weather.temp} °C</p>
            <p><strong>Humidity:</strong> {weather.humidity}%</p>
            <p><strong>Condition:</strong> {weather.condition}</p>
            <div className="advice-box">
              <strong>Advice:</strong> {weather.advice}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}