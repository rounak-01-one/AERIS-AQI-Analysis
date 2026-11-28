"""
VayuDrishti (वायुदृष्टि) - Utility Module
Domain constants, CPCB AQI standards, color palettes, and string formatting helpers.
"""

from typing import Dict, Tuple, Optional

# ==============================================================================
# CPCB Official Indian AQI Breakpoint Standards
# Source: Central Pollution Control Board (CPCB), MoEF&CC, Govt. of India
# ==============================================================================

CPCB_BREAKPOINTS = {
    # Pollutant: [(low_conc, high_conc, low_index, high_index), ...]
    "PM2.5": [
        (0, 30, 0, 50),
        (30, 60, 50, 100),
        (60, 90, 100, 200),
        (90, 120, 200, 300),
        (120, 250, 300, 400),
        (250, 500, 400, 500),
    ],
    "PM10": [
        (0, 50, 0, 50),
        (50, 100, 50, 100),
        (100, 250, 100, 200),
        (250, 350, 200, 300),
        (350, 430, 300, 400),
        (430, 600, 400, 500),
    ],
    "NO2": [
        (0, 40, 0, 50),
        (40, 80, 50, 100),
        (80, 180, 100, 200),
        (180, 280, 200, 300),
        (280, 400, 300, 400),
        (400, 600, 400, 500),
    ],
    "NH3": [
        (0, 200, 0, 50),
        (200, 400, 50, 100),
        (400, 800, 100, 200),
        (800, 1200, 200, 300),
        (1200, 1800, 300, 400),
        (1800, 2500, 400, 500),
    ],
    "SO2": [
        (0, 40, 0, 50),
        (40, 80, 50, 100),
        (80, 380, 100, 200),
        (380, 800, 200, 300),
        (800, 1600, 300, 400),
        (1600, 2400, 400, 500),
    ],
    "CO": [  # Note: CO is in mg/m3
        (0, 1.0, 0, 50),
        (1.0, 2.0, 50, 100),
        (2.0, 10.0, 100, 200),
        (10.0, 17.0, 200, 300),
        (17.0, 34.0, 300, 400),
        (34.0, 50.0, 400, 500),
    ],
    "O3": [
        (0, 50, 0, 50),
        (50, 100, 50, 100),
        (100, 168, 100, 200),
        (168, 208, 200, 300),
        (208, 748, 300, 400),
        (748, 1000, 400, 500),
    ],
}

# ==============================================================================
# Official Category Attributes (Colors, Labels, Health Advisories)
# ==============================================================================

AQI_CATEGORIES: Dict[str, Dict[str, str]] = {
    "Good": {
        "range": "0 – 50",
        "color": "#009665",
        "text_color": "#FFFFFF",
        "health_impact": "Minimal impact. Air quality is considered satisfactory.",
        "precaution": "Ideal for all outdoor activities and exercise.",
    },
    "Satisfactory": {
        "range": "51 – 100",
        "color": "#79c043",
        "text_color": "#FFFFFF",
        "health_impact": "Minor breathing discomfort to sensitive individuals.",
        "precaution": "Sensitive individuals should consider reducing prolonged outdoor exertion.",
    },
    "Moderate": {
        "range": "101 – 200",
        "color": "#fcd404",
        "text_color": "#1F2937",
        "health_impact": "Breathing discomfort to people with asthma, lungs and heart diseases.",
        "precaution": "Children and elderly should limit heavy outdoor activities.",
    },
    "Poor": {
        "range": "201 – 300",
        "color": "#f6851f",
        "text_color": "#FFFFFF",
        "health_impact": "Breathing discomfort to most people on prolonged exposure.",
        "precaution": "Wear an N95 mask outdoors. Avoid prolonged outdoor exertion.",
    },
    "Very Poor": {
        "range": "301 – 400",
        "color": "#e52427",
        "text_color": "#FFFFFF",
        "health_impact": "Respiratory illness to people on prolonged exposure. Pronounced effect on asthma patients.",
        "precaution": "Limit all outdoor activity. Keep windows closed and run air purifiers.",
    },
    "Severe": {
        "range": "401 – 500+",
        "color": "#8b191b",
        "text_color": "#FFFFFF",
        "health_impact": "Affects healthy people and seriously impacts those with existing medical conditions.",
        "precaution": "Health emergency warning. Everyone must stay indoors.",
    },
}

# Standard Units for Display
POLLUTANT_UNITS = {
    "PM2.5": "µg/m³",
    "PM10": "µg/m³",
    "NO": "µg/m³",
    "NO2": "µg/m³",
    "NOx": "ppb",
    "NH3": "µg/m³",
    "CO": "mg/m³",
    "SO2": "µg/m³",
    "O3": "µg/m³",
    "Benzene": "µg/m³",
    "Toluene": "µg/m³",
    "Xylene": "µg/m³",
    "AQI": "Index",
}

# Column aliases for resilient loading
POLLUTANT_ALIASES = {
    "pm2.5": "PM2.5",
    "pm25": "PM2.5",
    "pm_2_5": "PM2.5",
    "pm_25": "PM2.5",
    "pm10": "PM10",
    "pm_10": "PM10",
    "no": "NO",
    "no2": "NO2",
    "no_2": "NO2",
    "nox": "NOx",
    "nh3": "NH3",
    "co": "CO",
    "so2": "SO2",
    "so_2": "SO2",
    "o3": "O3",
    "ozone": "O3",
    "benzene": "Benzene",
    "toluene": "Toluene",
    "xylene": "Xylene",
    "aqi": "AQI",
    "aqi_bucket": "AQI_Bucket",
    "aqibucket": "AQI_Bucket",
    "city": "City",
    "date": "Date",
}


def get_aqi_category(aqi_val: Optional[float]) -> Tuple[str, str]:
    """
    Returns (category_name, hex_color) corresponding to an AQI numeric value.
    """
    if aqi_val is None or aqi_val < 0 or (isinstance(aqi_val, float) and aqi_val != aqi_val):
        return ("Unknown", "#9CA3AF")
    
    if aqi_val <= 50:
        return ("Good", AQI_CATEGORIES["Good"]["color"])
    elif aqi_val <= 100:
        return ("Satisfactory", AQI_CATEGORIES["Satisfactory"]["color"])
    elif aqi_val <= 200:
        return ("Moderate", AQI_CATEGORIES["Moderate"]["color"])
    elif aqi_val <= 300:
        return ("Poor", AQI_CATEGORIES["Poor"]["color"])
    elif aqi_val <= 400:
        return ("Very Poor", AQI_CATEGORIES["Very Poor"]["color"])
    else:
        return ("Severe", AQI_CATEGORIES["Severe"]["color"])


def format_number(val: Optional[float], decimals: int = 1) -> str:
    """Format float cleanly or return N/A if missing."""
    if val is None or (isinstance(val, float) and val != val):
        return "N/A"
    return f"{val:.{decimals}f}"
