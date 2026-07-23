from dotenv import load_dotenv
from flask import Flask
from flask_cors import CORS

from routes.forecast import forecast_bp
from routes.weather import weather_bp

load_dotenv()

app = Flask(__name__)
CORS(app)

app.register_blueprint(weather_bp)
app.register_blueprint(forecast_bp)

if __name__ == "__main__":
    app.run(port=5000, debug=True)