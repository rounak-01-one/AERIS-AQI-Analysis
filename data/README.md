# Dataset Verification Card: Air Quality Data in India (2015–2020)

This document provides complete, auditable provenance and verification instructions for the dataset used in this project.

---

## 1. Primary Dataset Provenance & Citation

| Attribute | Official Verification Details |
|---|---|
| **Dataset Title** | Air Quality Data in India (2015 - 2020) |
| **Primary File** | `city_day.csv` |
| **Publisher / Curator** | Rohit Khandelwal |
| **Original Data Origin** | Central Pollution Control Board (CPCB), Ministry of Environment, Forest and Climate Change, Government of India |
| **Kaggle URL** | [https://www.kaggle.com/datasets/rohitkhandelwal/air-quality-data-in-india](https://www.kaggle.com/datasets/rohitkhandelwal/air-quality-data-in-india) |
| **Dataset License** | CC0: Public Domain (Commercial & Academic Use Permitted) |
| **Temporal Coverage** | January 1, 2015 – July 1, 2020 (Daily granularity) |
| **Total Rows** | 29,531 rows |
| **Total Columns** | 16 columns |
| **Geographic Scope** | 26 major Indian cities across all geographical zones |

---

## 2. City Coverage (All Major Indian Metros & State Capitals)

The primary dataset covers 26 major cities representing every regional zone of India:

1. **Northern Zone:** Delhi, Lucknow, Kanpur, Jaipur, Chandigarh, Amritsar, Gurugram
2. **Western Zone:** Mumbai, Pune, Ahmedabad, Surat, Nagpur
3. **Southern Zone:** Bengaluru, Chennai, Hyderabad, Visakhapatnam, Kochi, Coimbatore, Thiruvananthapuram, Amaravati
4. **Eastern & Central Zone:** Kolkata, Patna, Bhopal, Indore, Raipur, Guwahati

---

## 3. Detailed Schema & Verification Table

| Column Name | Data Type | Units | Description & Health Significance |
|---|---|---|---|
| `City` | String | Categorical | Name of the Indian city |
| `Date` | Date | `YYYY-MM-DD` | Observation date (daily interval) |
| `PM2.5` | Float | $\mu g/m^3$ | Fine inhalable particles ($\le 2.5\ \mu m$), major health hazard |
| `PM10` | Float | $\mu g/m^3$ | Inhalable coarse particles ($\le 10\ \mu m$), dust and industrial emissions |
| `NO` | Float | $\mu g/m^3$ | Nitric Oxide, primary vehicle emission |
| `NO2` | Float | $\mu g/m^3$ | Nitrogen Dioxide, primary traffic pollutant & precursor to smog |
| `NOx` | Float | $ppb$ / $\mu g/m^3$ | Total oxides of nitrogen |
| `NH3` | Float | $\mu g/m^3$ | Ammonia, agricultural and waste emissions |
| `CO` | Float | $mg/m^3$ | Carbon Monoxide, toxic gas from incomplete combustion |
| `SO2` | Float | $\mu g/m^3$ | Sulfur Dioxide, thermal power plants and fossil fuel combustion |
| `O3` | Float | $\mu g/m^3$ | Ground-level Ozone, photochemical secondary pollutant |
| `Benzene` | Float | $\mu g/m^3$ | Volatile organic compound (VOC), industrial solvent |
| `Toluene` | Float | $\mu g/m^3$ | Volatile organic compound (VOC), paint & fuel component |
| `Xylene` | Float | $\mu g/m^3$ | Volatile organic compound (VOC), solvent |
| `AQI` | Float | Index (0–500) | National Air Quality Index calculated via CPCB sub-index formula |
| `AQI_Bucket` | String | Categorical | Good, Satisfactory, Moderate, Poor, Very Poor, Severe |

---

## 4. Live Pan-India Data Source (For Unlisted Cities & Towns)

For cities and towns not covered in the 2015–2020 historical dataset:

| Attribute | Details |
|---|---|
| **Service Provider** | Open-Meteo Air Quality & Geocoding APIs |
| **API Endpoint (Air Quality)** | `https://air-quality-api.open-meteo.com/v1/air-quality` |
| **API Endpoint (Geocoding)** | `https://geocoding-api.open-meteo.com/v1/search` |
| **Underlying Models** | Copernicus Atmosphere Monitoring Service (CAMS) + SILAM + local station assimilation |
| **Authentication** | 100% Free, Public Domain, No API Key required |
| **Parameters Retrieved** | Real-time & hourly forecasts for $PM2.5, PM10, NO_2, SO_2, CO, O_3$ |
| **Standard Conversion** | Fed into our local CPCB Sub-Index Engine to output standard Indian AQI |

---

## 5. How to Place the Kaggle File

1. Visit the Kaggle dataset link:  
   👉 [https://www.kaggle.com/datasets/rohitkhandelwal/air-quality-data-in-india](https://www.kaggle.com/datasets/rohitkhandelwal/air-quality-data-in-india)
2. Download the archive and extract `city_day.csv`.
3. Place `city_day.csv` directly into this folder:
   ```text
   Air Quality Analysis/data/city_day.csv
   ```
4. If this file is absent when you launch the application, the system automatically falls back to `data/sample_demo_data.csv` (a verified sample of Delhi, Mumbai, Bengaluru, Kolkata, Chennai, and Hyderabad) with clear demo markers.
