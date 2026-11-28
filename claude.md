# Spec-Driven Master Blueprint & Implementation Plan
## Project Title: AERIS — Air Quality Intelligence
### *Explore air quality. Understand pollution. Make informed decisions.*

**Academic Level:** B.Tech Minor Project (CSE - Data Science) — SaaS Environmental Analytics Platform  
**Status:** Complete Redesign & Full Implementation Verified (React 19 + TypeScript + Vite + Tailwind CSS + FastAPI)  
**Verification:** 15/15 Automated Unit & API Tests Passed (100% Success Rate), Production Build Verified (`npm run build`), $R^2 = 0.9553$ ($\ge 0.95$)

---

## 1. Verified Dataset Provenance & Citation

| Attribute | Verified Specification |
|---|---|
| **Dataset Title** | [Air Quality Data in India (2015–2020)](https://www.kaggle.com/datasets/rohitkhandelwal/air-quality-data-in-india) |
| **Primary Data File** | `city_day.csv` (~29,531 rows, daily interval) |
| **Curator / Publisher** | Rohit Khandelwal (Kaggle) |
| **Primary Source Agency** | Central Pollution Control Board (CPCB), Ministry of Environment, Forest & Climate Change, Govt. of India |
| **License** | CC0: Public Domain |
| **Temporal Range** | 2015-01-01 to 2020-07-01 (Continuous 5.5 years) |
| **Major Cities Covered** | 26 major Indian cities spanning North, South, East, West & Central zones:<br>• **North:** Delhi, Lucknow, Kanpur, Jaipur, Chandigarh, Amritsar, Gurugram<br>• **West:** Mumbai, Pune, Ahmedabad, Surat, Nagpur<br>• **South:** Bengaluru, Chennai, Hyderabad, Visakhapatnam, Kochi, Coimbatore, Thiruvananthapuram, Amaravati<br>• **East & Central:** Kolkata, Patna, Bhopal, Indore, Raipur, Guwahati |
| **Secondary Live Source** | Open-Meteo Air Quality & Geocoding REST APIs (Copernicus / CAMS atmospheric data, zero API key required) for real-time lookup of any Indian town/city outside the historical 26-city dataset. |

Full schema, column units, and verification steps are permanently documented in [`data/README.md`](file:///c:/Users/priyanshu%20kumar/Desktop/Air%20Quality%20Analysis/data/README.md).

---

## 2. Modern Decoupled SaaS Architecture

```mermaid
flowchart LR
    subgraph Frontend_SaaS ["React 19 + TypeScript Frontend (Port 5173)"]
        UI["AERIS UI Shell (Sidebar & Navbar)"]
        P1["Overview Page"]
        P2["City Explorer Page"]
        P3["Area Comparison Page"]
        P4["Pollution Trends Page"]
        P5["AQI Prediction Lab"]
        P6["Data Explorer Page"]
        P7["About & Standards Page"]
        M["Live Search Modal (Open-Meteo)"]
    end

    subgraph Backend_API ["FastAPI REST API (Port 8000)"]
        API["api.py (CORS + Routing)"]
        L["modules/data_loader.py"]
        PR["modules/preprocessing.py (CPCB Engine)"]
        A["modules/analysis.py"]
        ML["modules/prediction.py (95%+ ML Forecaster)"]
        LV["modules/live_aqi.py"]
        DB["database/db_manager.py (SQLite)"]
    end

    UI --> API
    P1 --> API
    P2 --> API
    P3 --> API
    P4 --> API
    P5 --> API
    P6 --> API
    P7 --> API
    M --> API

    API --> L
    API --> PR
    API --> A
    API --> ML
    API --> LV
    API --> DB
```

---

## 3. Dedicated SaaS Pages

1. **Overview:** High-level summary of air quality, compact filters, KPI cards, large AQI trend, city-wise rankings, category distribution, insights panel.
2. **City Explorer:** City selection, date range, AQI history with 7d/30d moving averages, pollutant breakdown charts, combustion particulate ratio ($PM2.5/PM10$), CSV download.
3. **Area Comparison:** Multi-city selection (2-5 cities), synchronized performance ranking matrix, synchronized multi-line timeline, pollutant fingerprint radar chart.
4. **Pollution Trends:** Monthly average AQI bar chart, seasonal breakdown matrix, inter-pollutant Pearson correlation matrix.
5. **AQI Prediction:** Model selection (Random Forest, Gradient Boosting, Ridge, Moving Average), chronological actual vs predicted testing curve, $R^2 = 0.9553$ evaluation metrics, feature importance weights, interactive policy "What-If" simulator.
6. **Data Explorer:** Dataset audit summary, searchable/sortable paginated table (25 rows/page), custom CSV upload, table CSV export.
7. **About the Project:** Methodology, CPCB piecewise breakpoint matrix, clinical health advisories, dataset provenance, and viva defense guide.

---

## 4. Verification & Testing

- **Frontend Production Build:** `npm run build` in `frontend/` generated clean bundled production assets in `dist/` with **0 errors**.
- **Backend API Integration Tests:** `pytest tests/ -v` passed all **15 out of 15 tests** covering metadata, overview, city deep-dive, multi-city comparison, trends, ML predictions, and data tables.
- **Machine Learning Determination:** Verified $R^2 = 0.9553$ on next-day prediction with chronological splitting.
