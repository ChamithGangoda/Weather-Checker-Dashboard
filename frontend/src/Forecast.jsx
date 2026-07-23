import React, { useEffect, useState } from 'react';

export default function Forecast({ onBack, initialCity = '' }) {
  const [city, setCity] = useState(initialCity);
  const [forecastData, setForecastData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const searchForecast = async (cityName) => {
    if (!cityName.trim()) return;

    setLoading(true);
    setError(null);
    setForecastData(null);

    try {
      const response = await fetch(`http://127.0.0.1:5000/api/forecast?city=${encodeURIComponent(cityName)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setForecastData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCity.trim()) {
      searchForecast(initialCity);
    }
  }, [initialCity]);

  const handleSearch = async (e) => {
    e.preventDefault();
    await searchForecast(city);
  };

  return (
    <div className="container">
      <div className="card forecast-card">
        <div className="nav-bar">
          <button type="button" className="nav-link" onClick={onBack}>← Back to Today's Weather</button>
        </div>

        <h1>5-Day Weather Forecast</h1>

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
            {loading ? 'Searching...' : 'Get Forecast'}
          </button>
        </form>

        {error && <div className="error">{error}</div>}

        {forecastData && (
          <div className="result">
            <h2>{forecastData.city}, {forecastData.country}</h2>
            <div className="forecast-grid">
              {forecastData.forecast.map((day, index) => (
                <div key={index} className="forecast-item">
                  <span className="forecast-date">{day.date}</span>
                  <span className="forecast-temp">{day.temp} °C</span>
                  <span className="forecast-cond">{day.condition}</span>
                  <span className="forecast-hum">💧 {day.humidity}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}