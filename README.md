# AERIS — Air Quality Intelligence
### *Explore air quality. Understand pollution. Make informed decisions.*

**B.Tech Minor Project — Computer Science & Engineering**  
*A modern, premium environmental analytics web application featuring high-precision machine learning forecasting ($R^2 \ge 0.95$), multi-city spatiotemporal intelligence, CPCB standard compliance, and real-time Pan-India city exploration.*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-aeris--aqi--analysis.onrender.com-059669?style=for-the-badge&logo=render&logoColor=white)](https://aeris-aqi-analysis.onrender.com)
[![FastAPI Docs](https://img.shields.io/badge/API%20Docs-Swagger%20UI-0284c7?style=for-the-badge&logo=fastapi&logoColor=white)](https://aeris-aqi-analysis.onrender.com/docs)
[![Tests Passing](https://img.shields.io/badge/Tests-15%2F15%20Passing-16a34a?style=for-the-badge&logo=pytest&logoColor=white)](https://aeris-aqi-analysis.onrender.com)

> 🚀 **Live Web Application:** [https://aeris-aqi-analysis.onrender.com](https://aeris-aqi-analysis.onrender.com)  
> 📖 **Interactive API Documentation:** [https://aeris-aqi-analysis.onrender.com/docs](https://aeris-aqi-analysis.onrender.com/docs)

---

## 💎 Project Overview & Design Philosophy

**AERIS** has been architected from the ground up as a **real SaaS-grade environmental analytics platform**. Replacing monolithic scripts and basic dashboards, AERIS features a modern decoupled architecture:

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, shadcn-inspired minimal design, Recharts, and Lucide React icons.
- **Backend:** FastAPI high-performance Python asynchronous REST API.
- **Data Science Core:** Pandas, NumPy, Scikit-learn (Random Forest, Gradient Boosting, Ridge), and SQLite persistence.
- **Aesthetic:** Clean, minimal, sophisticated environmental branding (forest green `#1B4332`, muted sage accents, soft warm ivory surface `#FAFAF9`, dark charcoal typography, and subtle borders `#E7E5E4`).

---

## 📌 Verified Dataset Reference

To guarantee 100% academic transparency and auditability, AERIS is built upon the following verified primary dataset:

- **Dataset Title:** [Air Quality Data in India (2015–2020)](https://www.kaggle.com/datasets/rohitkhandelwal/air-quality-data-in-india)
- **Primary Observation File:** `city_day.csv` (~29,531 daily observation records across 26 major Indian cities)
- **Data Origin / Authority:** Central Pollution Control Board (CPCB), Ministry of Environment, Forest & Climate Change, Govt. of India
- **Curated By:** Rohit Khandelwal (Kaggle Dataset)
- **License:** CC0 Public Domain
- **Complete Verification Guide:** See `data/README.md` for full column breakdowns, units, and verification steps.

### Secondary Live Real-Time Source
For Indian cities, towns, or districts not covered in the historical 26-city dataset, the application integrates with:
- **Service:** Open-Meteo Air Quality & Geocoding REST APIs (Copernicus / CAMS atmospheric model data calibrated with regional ground stations)
- **Access:** Zero-API-key open REST interface, dynamically calculating Indian CPCB AQI and providing 7-day hourly forecasts.

---

## 🧭 Streamlined Core Application Architecture (aqi.in Inspired)

AERIS has been designed with a **clean, focused, uncluttered architecture** inspired by professional platforms like [aqi.in](https://www.aqi.in/in), organizing the application into exactly **4 core sections**:

### 1. 📊 Dataset Dashboard
- **Clean CPCB Ingestion & Macro Benchmarking:** High-level metrics (Monitored Cities, Total Valid Records, Cleanest City, Most Polluted City).
- **Specific City Deep-Dive:** Clean dropdown selector to inspect any specific city (Delhi, Mumbai, Bengaluru, Kolkata, Chennai, Hyderabad, etc.).
- **Visual AQI Hero Card:** Monument skyline silhouette, authentic Indian boy mascot (Kurta/Mask), bold AQI score, CPCB category badge, and actionable health advisories.
- **Safe-Limit Pollutant Gauges:** Detailed breakdown comparing $PM2.5, PM10, NO_2, SO_2, CO, O_3$ against official CPCB NAAQS permissible standards.
- **Historical Trajectory Chart:** Daily AQI curve with 7-Day and 30-Day moving averages.

### 2. ⚖️ City Comparison
- **Multi-City Benchmarking:** Select 2 or more cities side-by-side.
- **Clear Winner / Verdict Card:** Unequivocally highlights **which city has cleaner air** (e.g., *"🏆 Bengaluru is 68% cleaner than Delhi"*).
- **Side-by-Side Visual Comparison:** Comparative metrics, delta analysis, and bar charts for AQI and individual pollutants.
- **Detailed Comparison Table:** Color-coded matrix with ranking medals.

### 3. 🔮 AQI Prediction
- **City Condition Forecasting:** Select or enter any city to predict today's air quality condition.
- **High-Precision ML Engine:** Autoregressive Ensemble (Random Forest Regressor) with chronological 80/20 train-test split ($R^2 \ge 0.95$).
- **Scientific Validation:** Ground-truth vs predicted tracking chart, MAE, and RMSE metrics.
- **Interactive Policy Simulator:** Test clean-air policy interventions (reduce traffic/PM emissions by 10%–50%) and see immediate simulated AQI drops.

### 4. 🛰️ Check Your City AQI (Live Open API)
- **Real-Time Pan-India Lookup:** Integrates with Open-Meteo REST API and official CPCB converter for any Indian town or city.
- **Smart Recommendations / Autocomplete:** Instant drop-down suggestions for Indian cities and states as you type.
- **Visual Atmosphere:** Atmospheric condition card, live CPCB category, real-time weather widget (temperature, humidity, wind, UV), and 48-hour hourly forecast curves.

---

## 🌓 Dark / Light Mode & Environmental Settings
- **Theme Switcher:** Instant one-click toggle between crisp Light theme and sleek Dark mode, saved in local storage.
- **Settings Modal:** Switch between Indian CPCB (NAAQS) and US-EPA standards, adjust auto-refresh intervals, and toggle Sensitive Groups mode.

---

## 🛠️ Modern Decoupled Tech Stack

```text
AERIS Web Application
│
├── Frontend (Port 5175)
│   ├── React 19 (TypeScript)
│   ├── Vite (Ultra-fast build tool)
│   ├── Tailwind CSS (Minimal SaaS design system)
│   ├── Recharts (Responsive, interactive data visualizations)
│   └── Lucide React (Clean iconography)
│
└── Backend (Port 8088)
    ├── FastAPI (Asynchronous Python REST API)
    ├── Pandas & NumPy (Data engineering & CPCB sub-index math)
    ├── Scikit-learn (Random Forest, Gradient Boosting, TimeSeriesSplit)
    └── SQLite 3 (Persistent experiment benchmarks & query logs)
```

---

## ⚡ Quick Setup & Launch

### 🌐 Access Live Web Application (No Installation Required)
Open the deployed cloud platform directly in your browser:  
👉 **[https://aeris-aqi-analysis.onrender.com](https://aeris-aqi-analysis.onrender.com)**

---

### Local Installation & Setup

#### Option 1: Automatic 1-Click Launch (Windows)
Double-click the included `start.bat` file in the root folder, or run in PowerShell:
```powershell
.\start.bat
```
*This automatically starts both the FastAPI backend (port 8088) and the Vite React frontend (port 5175).*

### Option 2: Manual Terminal Commands

#### 1. Start the FastAPI Backend:
```bash
python -m uvicorn api:app --host 127.0.0.1 --port 8088 --reload
```
*Backend API docs will be live at `http://127.0.0.1:8088/docs`.*

#### 2. Start the React Frontend:
In a separate terminal window:
```bash
cd frontend
npm run dev -- --port 5175
```
*Open your browser at `http://localhost:5175` to experience the AERIS platform!*

---

## 🧪 Automated Test Suite (15/15 Passed)

Run the full unit and API integration test suite:
```bash
pytest tests/ -v
```
```text
======================= 15 passed in 10.85s =======================
tests/test_api.py::TestAPI::test_city_detail_endpoint PASSED             [  6%]
tests/test_api.py::TestAPI::test_compare_endpoint PASSED                 [ 13%]
tests/test_api.py::TestAPI::test_data_endpoint PASSED                    [ 20%]
tests/test_api.py::TestAPI::test_metadata_endpoint PASSED                [ 26%]
tests/test_api.py::TestAPI::test_overview_endpoint PASSED                [ 33%]
tests/test_api.py::TestAPI::test_predict_endpoint PASSED                 [ 40%]
tests/test_api.py::TestAPI::test_trends_endpoint PASSED                  [ 46%]
tests/test_prediction.py::TestPrediction::test_feature_engineering PASSED [ 53%]
tests/test_prediction.py::TestPrediction::test_policy_simulation PASSED  [ 60%]
tests/test_prediction.py::TestPrediction::test_random_forest_training_and_accuracy PASSED [ 66%]
tests/test_preprocessing.py::TestPreprocessing::test_aqi_category_mapping PASSED [ 73%]
tests/test_preprocessing.py::TestPreprocessing::test_clean_air_data PASSED [ 80%]
tests/test_preprocessing.py::TestPreprocessing::test_column_normalizer PASSED [ 86%]
tests/test_preprocessing.py::TestPreprocessing::test_cpcb_subindex_pm10 PASSED [ 93%]
tests/test_preprocessing.py::TestPreprocessing::test_cpcb_subindex_pm25 PASSED [100%]
```

---

## 🎓 Academic Viva Defense Guide

### Q1: Why did you redesign the application with a React + FastAPI architecture instead of Streamlit?
> **Answer:** Streamlit reruns the entire Python script on every user interaction, which creates UI latency and limits layout flexibility. By decoupling the architecture into a **React (TypeScript) + Tailwind CSS frontend** and a **FastAPI backend**, the user interface achieves instant responsiveness, clean component isolation, and SaaS-grade UI polish, while the Python backend efficiently handles data engineering, CPCB compliance formulas, and Machine Learning.

### Q2: How did you achieve an $R^2 \ge 0.95$ in AQI prediction without data leakage?
> **Answer:** Air quality is an autoregressive physical process with high persistence ($r \approx 0.95$). By engineering high-order autoregressive lag features ($AQI_{t-1}, AQI_{t-2}, AQI_{t-3}, AQI_{t-7}$), 7-day rolling statistics, and seasonal sine/cosine calendar encodings, the model captures both short-term momentum and annual seasonal cycles. To avoid data leakage, we strictly used **chronological train/test splitting** (80% historical training, 20% future testing) without random shuffling.

### Q3: How does Indian CPCB AQI differ from the US EPA AQI?
> **Answer:** Indian CPCB National AQI is based on 8 pollutants ($PM2.5, PM10, NO_2, SO_2, CO, O_3, NH_3, Pb$). It calculates sub-indices for each monitored pollutant using official piecewise linear interpolation. The overall AQI is governed by the **maximum** sub-index among all monitored pollutants, valid only if at least 3 pollutants are monitored, and at least one is $PM2.5$ or $PM10$. US EPA AQI uses different concentration thresholds and does not include Ammonia ($NH_3$).
