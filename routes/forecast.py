import os

import requests
from flask import Blueprint, jsonify, request

forecast_bp = Blueprint("forecast", __name__)


@forecast_bp.route("/api/forecast", methods=["GET"])
def forecast():
    api_key = os.getenv("OPENWEATHER_API_KEY")
    city = request.args.get("city", "").strip()

    if not city:
        return jsonify({"error": "Please enter a city name."}), 400

    if not api_key:
        return jsonify({"error": "API key is missing. Check your .env file."}), 500

    url = (
        "http://api.openweathermap.org/data/2.5/forecast"
        f"?q={city}&appid={api_key}&units=metric"
    )

    try:
        response = requests.get(url)
        data = response.json()

        if str(data.get("cod")) != "200":
            return jsonify({"error": data.get("message", "City not found.").title()}), 400

        daily_forecast = {}
        for item in data.get("list", []):
            day = item["dt_txt"].split(" ")[0]
            if day not in daily_forecast:
                daily_forecast[day] = {
                    "temp": round(item["main"]["temp"]),
                    "condition": item["weather"][0]["description"].title(),
                    "humidity": item["main"]["humidity"],
                }

        forecast_items = [
            {
                "date": day,
                "temp": daily_forecast[day]["temp"],
                "condition": daily_forecast[day]["condition"],
                "humidity": daily_forecast[day]["humidity"],
            }
            for day in list(daily_forecast)[:5]
        ]

        return jsonify(
            {
                "city": data["city"]["name"],
                "country": data["city"]["country"],
                "forecast": forecast_items,
            }
        ), 200

    except Exception as e:
        return jsonify({"error": f"Failed to connect: {str(e)}"}), 500