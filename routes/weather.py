import os
from datetime import datetime, timedelta, timezone

import requests
from flask import Blueprint, jsonify, request

weather_bp = Blueprint("weather", __name__)


def get_advice(temp):
    if temp < 10:
        return "Cold day. Recommend wearing a heavy jacket and staying warm."
    elif 10 <= temp <= 22:
        return "Moderate weather. Suitable for outdoor activities with a light sweater."
    else:
        return "Warm weather. Stay hydrated and wear light clothing."


@weather_bp.route("/api/weather", methods=["GET"])
def weather():
    api_key = os.getenv("OPENWEATHER_API_KEY")
    city = request.args.get("city", "").strip()

    if not city:
        return jsonify({"error": "Please enter a city name."}), 400

    if not api_key:
        return jsonify({"error": "API key is missing. Check your .env file."}), 500

    url = f"http://api.openweathermap.org/data/2.5/weather?q={city}&appid={api_key}&units=metric"

    try:
        response = requests.get(url)
        data = response.json()

        if str(data.get("cod")) != "200":
            return jsonify({"error": data.get("message", "City not found.").title()}), 400

        timezone_offset = data.get("timezone", 0)
        local_time = (
            datetime.fromtimestamp(data["dt"], timezone.utc)
            .astimezone(timezone(timedelta(seconds=timezone_offset)))
            .strftime("%Y-%m-%d %H:%M:%S")
        )

        weather_info = {
            "city": data["name"],
            "country": data["sys"]["country"],
            "temp": round(data["main"]["temp"]),
            "humidity": data["main"]["humidity"],
            "condition": data["weather"][0]["description"].title(),
            "local_time": local_time,
            "advice": get_advice(round(data["main"]["temp"])),
        }
        return jsonify(weather_info), 200

    except Exception as e:
        return jsonify({"error": f"Failed to connect: {str(e)}"}), 500