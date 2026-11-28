# Google Antigravity Prompt — Build Air Quality Analysis in Different Areas

Act as a senior Python developer, Data Science engineer, and UI/UX developer. I want you to build a complete, functional, beginner-friendly academic project named:

**Air Quality Analysis in Different Areas**

This is my B.Tech Minor Project for Computer Science & Engineering (Data Science).

Do not just create a frontend or static dashboard. Build the complete working project, including data processing, analysis, visualizations, AQI comparison, prediction functionality, and documentation.

## 1. Project Background and Objective

Air pollution is a major environmental problem, and its severity varies across geographical areas.

The purpose of this project is to analyze historical air-quality data from different Indian cities and areas to understand pollution levels, compare air quality, identify trends, and explore future AQI prediction.

The project should help users:

- Understand air quality in different cities.
- Compare AQI and pollutant concentrations.
- Identify pollution trends and highly polluted areas.
- Analyze historical air-quality patterns.
- Visualize pollution data through graphs.
- Predict short-term AQI using suitable machine learning techniques.
- Access all analysis through a simple interactive dashboard.

The project is based on **historical data**, not live sensor monitoring.

## 2. Technology Stack

Use the following technologies:

- **Python** — Main programming language.
- **Pandas** — Data cleaning, manipulation, and analysis.
- **NumPy** — Numerical operations.
- **Matplotlib and Seaborn** — Data visualization.
- **Scikit-learn** — Machine learning and model evaluation.
- **Streamlit** — Interactive web dashboard.
- **SQLite** — Local database support for storing processed data or analysis records, where useful.

Use a simple Python-based architecture. Do not convert this project into MERN or use unnecessary technologies.

## 3. Dataset and Data Handling

The project is expected to work with a historical air-quality dataset, preferably the Indian city-wise dataset commonly named:

`city_day.csv`

The dataset may contain columns such as:

- City
- Date
- AQI
- AQI_Bucket
- PM2.5
- PM10
- NO
- NO2
- NOx
- NH3
- CO
- SO2
- O3
- Benzene
- Toluene

The actual available columns may differ.

**Important dataset instructions:**

- First inspect the actual CSV file available in the project directory.
- Do not assume every column exists.
- Make the application adaptable to different column names and missing columns.
- Allow the user to upload their own CSV dataset.
- If the dataset is not available, create a clear dataset-loading interface and explain where the required file should be placed.
- Do not generate fake pollution data and present it as real.
- Any sample dataset must be clearly labeled as demonstration data.

## 4. Data Preprocessing

Implement a proper data-cleaning pipeline:

- Load CSV data using Pandas.
- Display dataset dimensions and column names.
- Convert the Date column into a proper datetime format.
- Handle missing values appropriately.
- Identify duplicate records.
- Detect potential outliers.
- Handle invalid or negative pollutant values carefully.
- Provide a summary of data quality before and after cleaning.
- Allow filtering by city and date range.

Do not blindly remove all outliers. Explain or display how they are handled.

## 5. Main Dashboard

Create a clean, professional, academic-style dashboard using Streamlit.

Design requirements:

- White background with green environmental accents.
- Simple and professional layout.
- No excessive decorative cards or unnecessary animations.
- Clear headings and readable charts.
- Sidebar for filters.
- Responsive layout.
- Easy navigation between sections.

Dashboard sections should include:

### A. Overview

Display:

- Total records
- Number of cities available
- Average AQI
- Highest recorded AQI
- Lowest recorded AQI
- Selected city and date range

All values must be calculated from the actual dataset.

### B. Air Quality Analysis

Allow users to:

- Select a city.
- Select a date range.
- View AQI trends over time.
- View pollutant concentrations.
- Understand the selected city's historical air quality.

### C. Area-Wise Comparison

Allow users to compare multiple cities or areas.

Include:

- Average AQI comparison
- Highest AQI comparison
- Pollutant comparison
- City-wise ranking based on available data
- Comparison charts and tables

Make sure comparisons use a consistent date range whenever possible.

### D. Pollution Trend Analysis

Analyze historical pollution patterns using:

- Daily AQI trends
- Monthly average AQI
- Year-wise AQI comparison, if sufficient data exists
- Moving average for smoothing trends
- Pollutant variation over time

Explain what the charts represent.

### E. AQI Prediction

Implement a basic, understandable AQI prediction module using appropriate machine learning techniques.

Start with:

1. Moving Average as a simple baseline.
2. Linear Regression using suitable time-related or historical features, where appropriate.

If the dataset supports it, you may implement an additional forecasting model, but keep it optional and explain why it is suitable.

Requirements:

- Use chronological train-test splitting for time-based prediction.
- Avoid data leakage.
- Train the model only on valid data.
- Display actual versus predicted values.
- Evaluate the model using suitable metrics such as MAE, RMSE, and R² where applicable.
- Clearly show the prediction horizon.
- Display a warning that predictions are estimates, not guaranteed future AQI values.

Do not claim high accuracy without calculating it from the actual dataset.

## 6. AQI Interpretation

Provide a section explaining:

- What AQI means.
- Why AQI is important.
- What PM2.5 and PM10 represent.
- What other pollutants indicate.
- How AQI categories are interpreted.

If the dataset already contains an AQI_Bucket column, use it appropriately.

If AQI categories need to be calculated, use a documented and correct AQI standard. Do not invent a formula or mix different standards.

## 7. Data Visualization

Create meaningful and readable visualizations using Matplotlib and Seaborn.

Include:

- Line chart for AQI trends.
- Bar chart for city-wise AQI comparison.
- Bar chart for pollutant comparison.
- Histogram for AQI distribution.
- Heatmap for pollutant correlations.
- Monthly or seasonal trend charts, if supported by the data.
- Actual-versus-predicted AQI chart.

Charts should update dynamically based on the selected city, pollutant, and date range.

## 8. SQLite Integration

Use SQLite only where it adds practical value.

Possible uses:

- Store processed records.
- Store user-selected analysis history.
- Store prediction results.

Create a simple database structure and explain its purpose.

The application must also work with CSV data without requiring a complex database setup.

## 9. Project Structure

Organize the project into clean, modular files.

A suggested structure:

```text
air-quality-analysis/
│
├── app.py
├── requirements.txt
├── README.md
├── .gitignore
│
├── data/
│   └── README.md
│
├── database/
│   └── database.py
│
├── modules/
│   ├── data_loader.py
│   ├── preprocessing.py
│   ├── analysis.py
│   ├── visualization.py
│   └── prediction.py
│
├── utils/
│   └── helpers.py
│
└── tests/
    └── test_preprocessing.py
```

You may improve this structure if necessary, but keep it understandable for a student.

## 10. Testing and Error Handling

Make the application reliable.

Handle:

- Missing CSV files.
- Incorrect file formats.
- Missing required columns.
- Empty datasets.
- Invalid dates.
- Missing AQI values.
- Insufficient data for prediction.
- Model training errors.
- Database errors.

Display helpful error messages instead of crashing.

Add basic tests for important data-processing and prediction functions.

## 11. Final Deliverables

After development, provide:

1. Complete working source code.
2. `requirements.txt`.
3. A detailed README with setup instructions.
4. Dataset placement instructions.
5. Explanation of the project workflow.
6. Explanation of each technology used.
7. Instructions to run the application locally.
8. Explanation of the machine learning model and evaluation.
9. Screenshots or a clear description of the dashboard sections.
10. A list of implemented features and future improvements.

The project should run locally using:

```bash
pip install -r requirements.txt
streamlit run app.py
```

## 12. Development Instructions

Before writing code:

1. Inspect the current workspace.
2. Check whether the dataset already exists.
3. Understand its columns and structure.
4. Create the project architecture.
5. Implement the data-processing pipeline.
6. Build the dashboard.
7. Implement analysis and prediction.
8. Test the application.
9. Fix errors.
10. Update the README.

Do not stop after creating the initial UI. Continue until the core functionality is implemented and tested.

If any required information or dataset is missing, clearly identify it and build the application so that I can add the dataset later.

**Final goal:** Build a complete, functional, academic-level Data Science project that I can demonstrate during my college evaluation and explain confidently in technical interviews.