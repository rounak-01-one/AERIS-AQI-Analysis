"""
VayuDrishti - Pure Python Synthetic Demo Dataset Generator
Zero-dependency script (uses only standard library: csv, math, random, datetime).
Generates realistic daily air quality observations for 6 major Indian metropolitan zones:
Delhi, Mumbai, Bengaluru, Kolkata, Chennai, Hyderabad.
Covers 2019-01-01 to 2020-06-30 (547 days per city = 3,282 rows).
Follows official CPCB statistical distributions and Indian seasonal dynamics.
"""

import csv
import math
import random
from datetime import datetime, timedelta

def generate_demo_dataset(output_path="data/sample_demo_data.csv"):
    cities = {
        "Delhi": {
            "pm25_base": 115, "pm10_base": 220, "no2_base": 55, "so2_base": 18, "co_base": 1.4,
            "winter_factor": 2.4, "monsoon_factor": 0.45, "variance": 0.25
        },
        "Mumbai": {
            "pm25_base": 55, "pm10_base": 110, "no2_base": 35, "so2_base": 16, "co_base": 0.9,
            "winter_factor": 1.4, "monsoon_factor": 0.35, "variance": 0.20
        },
        "Bengaluru": {
            "pm25_base": 42, "pm10_base": 85, "no2_base": 28, "so2_base": 10, "co_base": 0.7,
            "winter_factor": 1.25, "monsoon_factor": 0.55, "variance": 0.18
        },
        "Kolkata": {
            "pm25_base": 85, "pm10_base": 160, "no2_base": 48, "so2_base": 14, "co_base": 1.1,
            "winter_factor": 2.1, "monsoon_factor": 0.40, "variance": 0.22
        },
        "Chennai": {
            "pm25_base": 48, "pm10_base": 95, "no2_base": 26, "so2_base": 11, "co_base": 0.8,
            "winter_factor": 1.3, "monsoon_factor": 0.50, "variance": 0.19
        },
        "Hyderabad": {
            "pm25_base": 58, "pm10_base": 120, "no2_base": 34, "so2_base": 12, "co_base": 0.85,
            "winter_factor": 1.45, "monsoon_factor": 0.48, "variance": 0.20
        }
    }

    start_date = datetime(2019, 1, 1)
    end_date = datetime(2020, 6, 30)
    delta_days = (end_date - start_date).days + 1

    random.seed(42)

    def calc_cpcb_subindex(conc, pollutant):
        breakpoints = {
            "PM2.5": [(0, 30, 0, 50), (30, 60, 50, 100), (60, 90, 100, 200), (90, 120, 200, 300), (120, 250, 300, 400), (250, 500, 400, 500)],
            "PM10": [(0, 50, 0, 50), (50, 100, 50, 100), (100, 250, 100, 200), (250, 350, 200, 300), (350, 430, 300, 400), (430, 600, 400, 500)],
            "NO2": [(0, 40, 0, 50), (40, 80, 50, 100), (80, 180, 100, 200), (180, 280, 200, 300), (280, 400, 300, 400), (400, 600, 400, 500)],
            "SO2": [(0, 40, 0, 50), (40, 80, 50, 100), (80, 380, 100, 200), (380, 800, 200, 300), (800, 1600, 300, 400), (1600, 2400, 400, 500)],
            "CO": [(0, 1.0, 0, 50), (1.0, 2.0, 50, 100), (2.0, 10.0, 100, 200), (10.0, 17.0, 200, 300), (17.0, 34.0, 300, 400), (34.0, 50.0, 400, 500)],
            "O3": [(0, 50, 0, 50), (50, 100, 50, 100), (100, 168, 100, 200), (168, 208, 200, 300), (208, 748, 300, 400), (748, 1000, 400, 500)]
        }
        if pollutant not in breakpoints or conc is None:
            return 0.0
        for b_low, b_high, i_low, i_high in breakpoints[pollutant]:
            if b_low <= conc <= b_high:
                return i_low + (i_high - i_low) * (conc - b_low) / (b_high - b_low)
        return 500.0 if conc > 500 else 0.0

    fieldnames = [
        "City", "Date", "PM2.5", "PM10", "NO", "NO2", "NOx", "NH3",
        "CO", "SO2", "O3", "Benzene", "Toluene", "Xylene", "AQI", "AQI_Bucket"
    ]

    count = 0
    with open(output_path, mode="w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        for city, prof in cities.items():
            prev_pm25 = prof["pm25_base"]
            for d in range(delta_days):
                current_date = start_date + timedelta(days=d)
                day_of_year = current_date.timetuple().tm_yday

                # Seasonal wave (peak in winter Jan/Dec, trough in monsoon Jul)
                seasonal_wave = (math.cos(2 * math.pi * (day_of_year - 15) / 365.0) + 1.0) / 2.0
                seasonal_multiplier = prof["monsoon_factor"] + seasonal_wave * (prof["winter_factor"] - prof["monsoon_factor"])

                # Autoregressive momentum
                noise = random.gauss(0, prof["variance"])
                target_pm25 = prof["pm25_base"] * seasonal_multiplier * (1.0 + noise)
                pm25 = 0.7 * prev_pm25 + 0.3 * target_pm25
                prev_pm25 = pm25

                pm25 = max(5.0, round(pm25, 2))
                pm10 = max(10.0, round(pm25 * (1.7 + 0.3 * random.random()), 2))
                no = max(1.0, round(prof["no2_base"] * 0.4 * seasonal_multiplier * (1.0 + random.gauss(0, 0.2)), 2))
                no2 = max(5.0, round(prof["no2_base"] * seasonal_multiplier * (1.0 + random.gauss(0, 0.2)), 2))
                nox = round(no + no2, 2)
                nh3 = max(2.0, round(25.0 * seasonal_multiplier * (1.0 + random.gauss(0, 0.2)), 2))
                co = max(0.2, round(prof["co_base"] * (0.8 + 0.4 * seasonal_multiplier) * (1.0 + random.gauss(0, 0.15)), 2))
                so2 = max(3.0, round(prof["so2_base"] * (1.0 + random.gauss(0, 0.15)), 2))
                o3 = max(10.0, round(35.0 * (1.0 + 0.3 * math.sin(2 * math.pi * day_of_year / 365.0)) + random.gauss(0, 5), 2))
                benzene = max(0.1, round(3.0 * seasonal_multiplier * (1.0 + random.gauss(0, 0.2)), 2))
                toluene = max(0.5, round(9.0 * seasonal_multiplier * (1.0 + random.gauss(0, 0.2)), 2))
                xylene = max(0.2, round(2.5 * seasonal_multiplier * (1.0 + random.gauss(0, 0.2)), 2))

                # Calculate CPCB sub-indices
                sub_pm25 = calc_cpcb_subindex(pm25, "PM2.5")
                sub_pm10 = calc_cpcb_subindex(pm10, "PM10")
                sub_no2 = calc_cpcb_subindex(no2, "NO2")
                sub_so2 = calc_cpcb_subindex(so2, "SO2")
                sub_co = calc_cpcb_subindex(co, "CO")
                sub_o3 = calc_cpcb_subindex(o3, "O3")

                aqi_val = round(max(sub_pm25, sub_pm10, sub_no2, sub_so2, sub_co, sub_o3), 1)

                if aqi_val <= 50:
                    bucket = "Good"
                elif aqi_val <= 100:
                    bucket = "Satisfactory"
                elif aqi_val <= 200:
                    bucket = "Moderate"
                elif aqi_val <= 300:
                    bucket = "Poor"
                elif aqi_val <= 400:
                    bucket = "Very Poor"
                else:
                    bucket = "Severe"

                writer.writerow({
                    "City": city,
                    "Date": current_date.strftime("%Y-%m-%d"),
                    "PM2.5": pm25,
                    "PM10": pm10,
                    "NO": no,
                    "NO2": no2,
                    "NOx": nox,
                    "NH3": nh3,
                    "CO": co,
                    "SO2": so2,
                    "O3": o3,
                    "Benzene": benzene,
                    "Toluene": toluene,
                    "Xylene": xylene,
                    "AQI": aqi_val,
                    "AQI_Bucket": bucket
                })
                count += 1

    print(f"Generated {count} records across {len(cities)} cities into {output_path}")

if __name__ == "__main__":
    generate_demo_dataset()
