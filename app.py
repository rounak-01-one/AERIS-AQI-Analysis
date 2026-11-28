"""
VayuDrishti (वायुदृष्टि) - Master Streamlit Web Application
Pan-India Air Quality Analytics, CPCB Compliance & 95%+ Machine Learning Forecasting Platform.
B.Tech Minor Project — Computer Science & Engineering (Data Science).
"""

import os
import streamlit as st
import pandas as pd
import numpy as np
import plotly.graph_objects as go

# Set page config as the very first Streamlit command
st.set_page_config(
    page_title="VayuDrishti | Air Quality Analytics & Forecasting",
    page_icon="🌿",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Import internal modular components
from modules.data_loader import load_dataset
from modules.preprocessing import clean_air_data
from modules.analysis import (
    get_city_kpis, get_city_rankings, compare_cities,
    get_seasonal_trends, get_pollutant_correlations, filter_by_date_and_city
)
from modules.visualization import (
    create_cpcb_gauge, plot_aqi_trend, plot_city_rankings_bar,
    plot_pollutant_radar, plot_seasonal_heatmap, plot_prediction_curve,
    plot_live_forecast_trend
)
from modules.prediction import train_and_evaluate_models, simulate_policy_intervention
from modules.live_aqi import fetch_live_city_aqi
from database.db_manager import (
    init_db, log_model_experiment, log_live_query,
    get_experiment_logs, get_live_query_logs
)
from utils.helpers import AQI_CATEGORIES, CPCB_BREAKPOINTS, POLLUTANT_UNITS, get_aqi_category

# ==============================================================================
# Custom CSS for Academic & Environmental Aesthetic
# ==============================================================================
st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    
    html, body, [class*="css"] {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    
    .main-header {
        font-size: 2.2rem;
        font-weight: 700;
        color: #1b5e20;
        margin-bottom: 0.2rem;
    }
    .sub-header {
        font-size: 1.05rem;
        color: #4b5563;
        margin-bottom: 1.5rem;
    }
    .kpi-card {
        background: #ffffff;
        border: 1px solid #e5e7eb;
        border-radius: 10px;
        padding: 16px 20px;
        box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        margin-bottom: 10px;
    }
    .kpi-title {
        font-size: 0.82rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #6b7280;
    }
    .kpi-value {
        font-size: 1.85rem;
        font-weight: 700;
        color: #111827;
        margin-top: 4px;
    }
    .kpi-delta {
        font-size: 0.85rem;
        font-weight: 500;
        margin-top: 4px;
    }
    .status-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 9999px;
        font-size: 0.85rem;
        font-weight: 600;
        color: #ffffff;
    }
    .source-box {
        background-color: #f0fdf4;
        border: 1px solid #bbf7d0;
        border-radius: 8px;
        padding: 10px 14px;
        font-size: 0.85rem;
        color: #166534;
        margin-bottom: 15px;
    }
</style>
""", unsafe_allow_html=True)


# ==============================================================================
# Application State Initialization
# ==============================================================================
init_db()

@st.cache_data(show_spinner=False)
def get_cached_cleaned_data(file_source_key, uploaded_bytes=None):
    if uploaded_bytes is not None:
        import io
        buf = io.BytesIO(uploaded_bytes)
        df, meta = load_dataset(uploaded_file=buf)
    else:
        df, meta = load_dataset()
    if df is not None:
        cleaned_df, audit = clean_air_data(df)
        return cleaned_df, meta, audit
    return None, meta, {}


# ==============================================================================
# Sidebar Controls & Data Selection
# ==============================================================================
with st.sidebar:
    st.markdown("### 🌿 **VayuDrishti** <span style='font-size:14px; color:#166534;'>वायुदृष्टि</span>", unsafe_allow_html=True)
    st.caption("Pan-India Air Quality Analytics & 95%+ ML Prediction")
    st.divider()

    st.markdown("#### 📂 **Dataset Configuration**")
    data_mode = st.radio(
        "Select Data Ingestion Mode:",
        ["Kaggle / Built-in Dataset", "Upload Custom CSV"],
        index=0
    )

    uploaded_file = None
    uploaded_bytes = None
    if data_mode == "Upload Custom CSV":
        uploaded_file = st.file_uploader("Upload Air Quality CSV", type=["csv"])
        if uploaded_file is not None:
            uploaded_bytes = uploaded_file.getvalue()

    # Load dataset
    with st.spinner("Processing & cleansing air quality records..."):
        df, metadata, audit_report = get_cached_cleaned_data(
            file_source_key="uploaded" if uploaded_bytes else "default",
            uploaded_bytes=uploaded_bytes
        )

    if df is None:
        st.error(metadata.get("message", "Error loading dataset."))
        st.stop()

    st.markdown(f"<div class='source-box'>{metadata.get('message', '')}</div>", unsafe_allow_html=True)

    # City Selector
    available_cities = metadata.get("cities", [])
    default_city = "Delhi" if "Delhi" in available_cities else (available_cities[0] if available_cities else "")
    selected_city = st.selectbox("🎯 Focus City:", available_cities, index=available_cities.index(default_city) if default_city in available_cities else 0)

    # Date Range Filter
    min_date = metadata.get("min_date")
    max_date = metadata.get("max_date")
    if min_date and max_date:
        st.markdown("#### 📅 **Temporal Filter**")
        date_selection = st.date_input(
            "Date Range:",
            value=(min_date.date(), max_date.date()),
            min_value=min_date.date(),
            max_value=max_date.date()
        )
        if isinstance(date_selection, (tuple, list)) and len(date_selection) == 2:
            start_date, end_date = date_selection
        else:
            start_date, end_date = min_date.date(), max_date.date()
    else:
        start_date, end_date = None, None

    st.divider()
    st.caption("B.Tech Minor Project — CSE (Data Science)\nCPCB NAAQS Compliance Engine")


# ==============================================================================
# Main Dashboard Header & Navigation
# ==============================================================================
st.markdown("<div class='main-header'>VayuDrishti (वायुदृष्टि)</div>", unsafe_allow_html=True)
st.markdown("<div class='sub-header'>High-Precision Environmental Intelligence, Multi-City Spatiotemporal Analytics & 95%+ Machine Learning Forecasting</div>", unsafe_allow_html=True)

# 7 Primary Functional Tabs
tab1, tab2, tab3, tab4, tab5, tab6, tab7 = st.tabs([
    "🌐 National Overview",
    "🔍 City Deep-Dive",
    "⚖️ Area-Wise Comparison",
    "🤖 95%+ ML Prediction Lab",
    "📍 Live Pan-India City Search",
    "📘 CPCB Standards & Health Guide",
    "🗄️ Experiment Logs & History"
])


# ==============================================================================
# TAB 1: NATIONAL OVERVIEW & RANKINGS
# ==============================================================================
with tab1:
    st.markdown("### 🇮🇳 National Air Quality Overview & Cleanliness Leaderboard")
    st.markdown("Macro-level statistics aggregated across all major Indian metropolitan areas.")

    # High-level KPIs
    col1, col2, col3, col4, col5 = st.columns(5)
    rank_df = get_city_rankings(df, start_date=start_date, end_date=end_date)

    with col1:
        st.markdown(f"""
        <div class='kpi-card'>
            <div class='kpi-title'>Total Monitored Cities</div>
            <div class='kpi-value'>{len(available_cities)}</div>
            <div class='kpi-delta' style='color:#059669;'>Across India</div>
        </div>
        """, unsafe_allow_html=True)

    with col2:
        st.markdown(f"""
        <div class='kpi-card'>
            <div class='kpi-title'>Observation Records</div>
            <div class='kpi-value'>{len(df):,}</div>
            <div class='kpi-delta' style='color:#2563eb;'>Verified Observations</div>
        </div>
        """, unsafe_allow_html=True)

    with col3:
        nat_avg = df["AQI"].mean() if "AQI" in df.columns else 0.0
        cat, colr = get_aqi_category(nat_avg)
        st.markdown(f"""
        <div class='kpi-card'>
            <div class='kpi-title'>National Average AQI</div>
            <div class='kpi-value' style='color:{colr};'>{nat_avg:.1f}</div>
            <div class='kpi-delta' style='color:{colr};'>● {cat}</div>
        </div>
        """, unsafe_allow_html=True)

    with col4:
        cleanest_city = rank_df.iloc[0]["City"] if not rank_df.empty else "N/A"
        cleanest_aqi = rank_df.iloc[0]["Average AQI"] if not rank_df.empty else 0.0
        st.markdown(f"""
        <div class='kpi-card'>
            <div class='kpi-title'>Cleanest Metropolitan Area</div>
            <div class='kpi-value' style='font-size:1.4rem; color:#059669;'>{cleanest_city}</div>
            <div class='kpi-delta' style='color:#059669;'>Avg AQI: {cleanest_aqi:.1f}</div>
        </div>
        """, unsafe_allow_html=True)

    with col5:
        most_polluted = rank_df.iloc[-1]["City"] if not rank_df.empty else "N/A"
        polluted_aqi = rank_df.iloc[-1]["Average AQI"] if not rank_df.empty else 0.0
        st.markdown(f"""
        <div class='kpi-card'>
            <div class='kpi-title'>Most Polluted Metro</div>
            <div class='kpi-value' style='font-size:1.4rem; color:#dc2626;'>{most_polluted}</div>
            <div class='kpi-delta' style='color:#dc2626;'>Avg AQI: {polluted_aqi:.1f}</div>
        </div>
        """, unsafe_allow_html=True)

    st.markdown("---")

    # City Rankings Visualizations
    vcol1, vcol2 = st.columns([3, 2])
    with vcol1:
        st.plotly_chart(plot_city_rankings_bar(rank_df), use_container_width=True)

    with vcol2:
        st.markdown("#### 📋 Cleanliness Ranking Matrix")
        st.dataframe(
            rank_df[["City", "Average AQI", "Peak AQI", "Status", "Good Days (%)"]],
            use_container_width=True,
            height=420
        )


# ==============================================================================
# TAB 2: CITY HISTORICAL DEEP-DIVE
# ==============================================================================
with tab2:
    st.markdown(f"### 🔍 Detailed Atmospheric Deep-Dive: **{selected_city}**")
    
    city_kpis = get_city_kpis(df, selected_city, start_date=start_date, end_date=end_date)
    if not city_kpis:
        st.warning(f"No records available for {selected_city} within the selected date range.")
    else:
        # Gauge and Quick KPIs
        g_col, k1, k2, k3 = st.columns([1.5, 1, 1, 1])
        with g_col:
            st.plotly_chart(
                create_cpcb_gauge(city_kpis["latest_aqi"], city_kpis["latest_category"], f"Current AQI — {selected_city}"),
                use_container_width=True
            )
        with k1:
            st.markdown(f"""
            <div class='kpi-card'>
                <div class='kpi-title'>Historical Mean AQI</div>
                <div class='kpi-value'>{city_kpis['avg_aqi']}</div>
                <div class='kpi-delta'>Over {city_kpis['total_days']:,} days</div>
            </div>
            <div class='kpi-card'>
                <div class='kpi-title'>7-Day Moving Avg</div>
                <div class='kpi-value' style='color:#2563eb;'>{city_kpis['ma_7']}</div>
                <div class='kpi-delta'>Short-term trend</div>
            </div>
            """, unsafe_allow_html=True)
        with k2:
            st.markdown(f"""
            <div class='kpi-card'>
                <div class='kpi-title'>Peak Pollution Day</div>
                <div class='kpi-value' style='color:#dc2626;'>{city_kpis['max_aqi']}</div>
                <div class='kpi-delta'>{city_kpis['max_date']}</div>
            </div>
            <div class='kpi-card'>
                <div class='kpi-title'>Cleanest Day</div>
                <div class='kpi-value' style='color:#059669;'>{city_kpis['min_aqi']}</div>
                <div class='kpi-delta'>{city_kpis['min_date']}</div>
            </div>
            """, unsafe_allow_html=True)
        with k3:
            st.markdown(f"""
            <div class='kpi-card'>
                <div class='kpi-title'>Good / Satisfactory Days</div>
                <div class='kpi-value' style='color:#059669;'>{city_kpis['good_days_pct']}%</div>
                <div class='kpi-delta'>AQI ≤ 100</div>
            </div>
            <div class='kpi-card'>
                <div class='kpi-title'>Dominant Pollutant</div>
                <div class='kpi-value' style='font-size:1.4rem; color:#7c3aed;'>{city_kpis['dominant_pollutant']}</div>
                <div class='kpi-delta'>PM2.5/PM10 Ratio: {city_kpis['pm_ratio']}</div>
            </div>
            """, unsafe_allow_html=True)

        st.markdown("---")
        # Time-Series Chart
        st.plotly_chart(plot_aqi_trend(df, selected_city, show_ma=True), use_container_width=True)

        # Seasonal Heatmap & Pollutant Correlation
        c_left, c_right = st.columns([3, 2])
        with c_left:
            st.plotly_chart(plot_seasonal_heatmap(df, selected_city), use_container_width=True)
        with c_right:
            st.markdown("#### 🔗 Pollutant Correlation Matrix")
            corr_df = get_pollutant_correlations(df, selected_city)
            if not corr_df.empty:
                st.dataframe(corr_df.style.background_gradient(cmap="coolwarm", vmin=-1, vmax=1), use_container_width=True)
            else:
                st.info("Insufficient pollutant columns to compute correlation matrix.")


# ==============================================================================
# TAB 3: AREA-WISE COMPARATIVE ANALYTICS
# ==============================================================================
with tab3:
    st.markdown("### ⚖️ Multi-City Comparative Analysis")
    st.markdown("Perform head-to-head atmospheric benchmarking across up to 4 Indian cities over identical date intervals.")

    default_comparisons = [c for c in ["Delhi", "Mumbai", "Bengaluru", "Kolkata"] if c in available_cities]
    selected_compare_cities = st.multiselect(
        "Select Cities to Compare:",
        options=available_cities,
        default=default_comparisons[:3]
    )

    if len(selected_compare_cities) < 2:
        st.info("Please select at least 2 cities to display comparative analytics.")
    else:
        # Comparison Table
        comp_df = compare_cities(df, selected_compare_cities, start_date=start_date, end_date=end_date)
        st.dataframe(comp_df, use_container_width=True)

        col_radar, col_lines = st.columns([1, 1])
        with col_radar:
            st.plotly_chart(plot_pollutant_radar(df, selected_compare_cities), use_container_width=True)

        with col_lines:
            # Comparative AQI Line Chart
            comp_fig = go.Figure()
            for c in selected_compare_cities:
                sub_c = filter_by_date_and_city(df, city=c, start_date=start_date, end_date=end_date).sort_values(by="Date")
                sub_c["MA_7"] = sub_c["AQI"].rolling(7, min_periods=1).mean()
                comp_fig.add_trace(go.Scatter(
                    x=sub_c["Date"], y=sub_c["MA_7"], name=c, mode="lines",
                    hovertemplate=f"<b>{c}</b>: %{{y:.1f}}<extra></extra>"
                ))
            comp_fig.update_layout(
                title="<b>7-Day Moving Average AQI Comparison</b>",
                xaxis_title="Date", yaxis_title="AQI (7-Day MA)",
                template="plotly_white", height=450, hovermode="x unified"
            )
            st.plotly_chart(comp_fig, use_container_width=True)


# ==============================================================================
# TAB 4: 95%+ MACHINE LEARNING FORECASTING LAB
# ==============================================================================
with tab4:
    st.markdown("### 🤖 High-Precision Machine Learning Forecasting Lab")
    st.markdown(r"""
    **Academic Objective:** Predict next-day AQI ($AQI_{t+1}$) using chronological time-series validation.  
    *Target Benchmark:* Continuous Regression $R^2 \ge 0.95$ and CPCB Health Category Accuracy $\ge 95\%$.
    """)

    mcol1, mcol2, mcol3 = st.columns([2, 1, 1])
    with mcol1:
        ml_model_choice = st.selectbox(
            "Select Forecasting Algorithm:",
            ["Random Forest Regressor", "Gradient Boosting", "Linear Regression (Ridge)", "Moving Average Baseline"],
            index=0
        )
    with mcol2:
        st.write("")
        st.write("")
        train_btn = st.button("🚀 Train & Evaluate Model", use_container_width=True)

    if train_btn or "last_ml_results" in st.session_state:
        if train_btn:
            with st.spinner(f"Training {ml_model_choice} on historical records of {selected_city}..."):
                results = train_and_evaluate_models(df, selected_city, ml_model_choice)
                st.session_state["last_ml_results"] = results
        else:
            results = st.session_state["last_ml_results"]

        if "error" in results:
            st.error(results["error"])
        else:
            metrics = results["metrics"]
            
            # Scorecard
            sc1, sc2, sc3, sc4, sc5 = st.columns(5)
            r2_val = metrics['r2_score']
            r2_color = "#059669" if r2_val >= 0.90 else "#2563eb"
            with sc1:
                st.markdown(f"""
                <div class='kpi-card'>
                    <div class='kpi-title'>R² Determination Score</div>
                    <div class='kpi-value' style='color:{r2_color};'>{r2_val:.4f}</div>
                    <div class='kpi-delta' style='color:{r2_color};'>Target: ≥ 0.9500</div>
                </div>
                """, unsafe_allow_html=True)
            with sc2:
                cat_acc = metrics['category_accuracy']
                acc_color = "#059669" if cat_acc >= 95.0 else "#2563eb"
                st.markdown(f"""
                <div class='kpi-card'>
                    <div class='kpi-title'>Category Accuracy</div>
                    <div class='kpi-value' style='color:{acc_color};'>{cat_acc:.1f}%</div>
                    <div class='kpi-delta' style='color:{acc_color};'>CPCB Health Buckets</div>
                </div>
                """, unsafe_allow_html=True)
            with sc3:
                st.markdown(f"""
                <div class='kpi-card'>
                    <div class='kpi-title'>Mean Absolute Error (MAE)</div>
                    <div class='kpi-value'>{metrics['mae']}</div>
                    <div class='kpi-delta'>AQI Points Deviation</div>
                </div>
                """, unsafe_allow_html=True)
            with sc4:
                st.markdown(f"""
                <div class='kpi-card'>
                    <div class='kpi-title'>Root Mean Squared (RMSE)</div>
                    <div class='kpi-value'>{metrics['rmse']}</div>
                    <div class='kpi-delta'>Penalizes Outlier Misses</div>
                </div>
                """, unsafe_allow_html=True)
            with sc5:
                st.markdown(f"""
                <div class='kpi-card'>
                    <div class='kpi-title'>MAPE Deviation</div>
                    <div class='kpi-value'>{metrics['mape']}%</div>
                    <div class='kpi-delta'>Relative Error</div>
                </div>
                """, unsafe_allow_html=True)

            st.caption(f"Chronological Split: **Training Period:** {results['train_date_range']} ({results['train_samples']} days) | **Testing Period:** {results['test_date_range']} ({results['test_samples']} days). Zero lookahead data leakage.")

            # Actual vs Predicted Plot
            st.plotly_chart(
                plot_prediction_curve(results["predictions"], results["model_name"], metrics["r2_score"]),
                use_container_width=True
            )

            # Feature Importance
            if results.get("feature_importance"):
                st.markdown("#### ⚖️ Top Predictive Features (Autoregressive & Precursors)")
                f_df = pd.DataFrame(list(results["feature_importance"].items())[:8], columns=["Feature", "Importance / Weight"])
                st.dataframe(f_df, use_container_width=True)

            # Save Experiment Button
            if st.button("💾 Save Benchmark Run to SQLite Database"):
                exp_id = log_model_experiment(
                    city=selected_city,
                    model_name=ml_model_choice,
                    metrics=metrics,
                    train_samples=results["train_samples"],
                    test_samples=results["test_samples"],
                    notes=f"Chronological split on {selected_city}"
                )
                st.success(f"Benchmark experiment logged into SQLite database (Run ID: #{exp_id})!")

            st.markdown("---")
            # Interactive What-If Scenario Simulator
            st.markdown("#### 🧪 Policy 'What-If' Emission Reduction Simulator")
            st.markdown("Simulate the real-world AQI impact of clean air action policies (e.g., odd-even vehicular restrictions, industrial transition, EV subsidies):")

            w1, w2, w3 = st.columns(3)
            with w1:
                pm25_red = st.slider("Reduce PM2.5 Emissions (%):", 0, 70, 20)
            with w2:
                pm10_red = st.slider("Reduce PM10 Road & Construction Dust (%):", 0, 70, 25)
            with w3:
                no2_red = st.slider("Reduce Vehicular NO2 Emissions (%):", 0, 70, 30)

            sim_res = simulate_policy_intervention(
                model=results["model"],
                latest_features=results["latest_features"],
                feature_cols=results["feature_cols"],
                reductions={"PM2.5": pm25_red, "PM10": pm10_red, "NO2": no2_red}
            )

            if "error" not in sim_res:
                s_left, s_right = st.columns([1, 1])
                with s_left:
                    st.metric(
                        label=f"Baseline Projected AQI ({selected_city})",
                        value=f"{sim_res['baseline_aqi']} ({sim_res['baseline_category']})"
                    )
                with s_right:
                    st.metric(
                        label="Projected AQI Under Clean Air Policy",
                        value=f"{sim_res['simulated_aqi']} ({sim_res['simulated_category']})",
                        delta=f"-{sim_res['aqi_improvement']} pts (-{sim_res['percentage_improvement']}%)",
                        delta_color="normal"
                    )


# ==============================================================================
# TAB 5: LIVE PAN-INDIA CITY AQI EXPLORER
# ==============================================================================
with tab5:
    st.markdown("### 📍 Live Pan-India City & Town AQI Search")
    st.markdown("""
    Query real-time atmospheric measurements for **any Indian city, town, or state**.  
    Data is ingested live from open atmospheric APIs (Open-Meteo) and evaluated via our local CPCB compliance engine.
    """)

    l_col1, l_col2, l_btn = st.columns([2, 2, 1])
    with l_col1:
        search_city = st.text_input("Enter City / Town Name:", value="Patna")
    with l_col2:
        search_state = st.text_input("Enter State (Optional):", value="Bihar")
    with l_btn:
        st.write("")
        st.write("")
        live_btn = st.button("🌐 Search Live AQI", use_container_width=True)

    if live_btn or "last_live_query" in st.session_state:
        if live_btn:
            with st.spinner(f"Querying live atmospheric data for {search_city}, {search_state}..."):
                live_data = fetch_live_city_aqi(search_city, search_state)
                st.session_state["last_live_query"] = live_data
        else:
            live_data = st.session_state["last_live_query"]

        if live_data["status"] == "error":
            st.error(live_data["message"])
        else:
            # Log to SQLite
            log_live_query(
                city=live_data["city"],
                state=live_data["state"],
                aqi=live_data["cpcb_aqi"],
                bucket=live_data["cpcb_bucket"],
                coordinates=live_data["coordinates"]
            )

            # Live Display
            st.success(f"📍 Live coordinates resolved: **{live_data['city']}, {live_data['state']}** ({live_data['coordinates']}) | Timestamp: {live_data['observation_time']}")

            g_col, p_col = st.columns([1, 2])
            with g_col:
                st.plotly_chart(
                    create_cpcb_gauge(live_data["cpcb_aqi"], live_data["cpcb_bucket"], f"Live AQI — {live_data['city']}"),
                    use_container_width=True
                )
            with p_col:
                st.markdown("#### 🔬 Real-Time Pollutant Concentrations")
                pol_cols = st.columns(3)
                pollutants = live_data["pollutants"]
                with pol_cols[0]:
                    st.metric("PM2.5", f"{pollutants['PM2.5']} µg/m³")
                    st.metric("PM10", f"{pollutants['PM10']} µg/m³")
                with pol_cols[1]:
                    st.metric("NO2", f"{pollutants['NO2']} µg/m³")
                    st.metric("SO2", f"{pollutants['SO2']} µg/m³")
                with pol_cols[2]:
                    st.metric("CO", f"{pollutants['CO']} mg/m³")
                    st.metric("O3", f"{pollutants['O3']} µg/m³")

            # 7-day Hourly Forecast
            if not live_data["forecast_hourly"].empty:
                st.plotly_chart(
                    plot_live_forecast_trend(live_data["forecast_hourly"], live_data["city"]),
                    use_container_width=True
                )


# ==============================================================================
# TAB 6: CPCB STANDARDS & HEALTH GUIDE
# ==============================================================================
with tab6:
    st.markdown("### 📘 National Air Quality Index (CPCB NAAQS) Standards & Health Advisory")
    st.markdown("""
    The Indian National Air Quality Index (AQI) was launched by the Central Pollution Control Board (CPCB)
    to transform complex chemical atmospheric concentrations into a single understandable color-coded health rating.
    """)

    # Category Cards
    cat_cols = st.columns(3)
    idx = 0
    for cat_name, cat_info in AQI_CATEGORIES.items():
        with cat_cols[idx % 3]:
            st.markdown(f"""
            <div style='background-color:{cat_info["color"]}; padding:14px; border-radius:8px; color:{cat_info["text_color"]}; margin-bottom:12px;'>
                <h4 style='margin:0; color:{cat_info["text_color"]};'>{cat_name} ({cat_info["range"]})</h4>
                <p style='margin:6px 0 0 0; font-size:0.85rem;'><b>Health Impact:</b> {cat_info["health_impact"]}</p>
                <p style='margin:4px 0 0 0; font-size:0.82rem;'><b>Advisory:</b> {cat_info["precaution"]}</p>
            </div>
            """, unsafe_allow_html=True)
        idx += 1

    st.markdown("---")
    st.markdown("#### 🔬 Official CPCB Piecewise Linear Breakpoint Matrix")
    st.caption("All units in µg/m³ except CO which is measured in mg/m³.")
    
    breakpoint_records = []
    for pollutant, ranges in CPCB_BREAKPOINTS.items():
        row = {"Pollutant": pollutant, "Unit": POLLUTANT_UNITS.get(pollutant, "µg/m³")}
        for i, (b_low, b_high, i_low, i_high) in enumerate(ranges):
            cat_label = list(AQI_CATEGORIES.keys())[i]
            row[cat_label] = f"{b_low} – {b_high}"
        breakpoint_records.append(row)
    
    st.dataframe(pd.DataFrame(breakpoint_records), use_container_width=True)


# ==============================================================================
# TAB 7: DATABASE EXPERIMENT LOGS & HISTORY
# ==============================================================================
with tab7:
    st.markdown("### 🗄️ SQLite Experiment Logging & Audit Persistence")
    st.markdown("All model benchmark evaluations and live search queries are stored in local SQLite storage (`database/air_quality.db`).")

    tab_db1, tab_db2, tab_db3 = st.tabs(["📊 Model Training Benchmark Runs", "📍 Live City Query History", "🧹 Data Cleaning Audit"])

    with tab_db1:
        st.markdown("#### Model Evaluation Experiment Benchmarks")
        exp_df = get_experiment_logs()
        if exp_df.empty:
            st.info("No model experiments logged yet. Train a model in Tab 4 and click 'Save Benchmark Run'.")
        else:
            st.dataframe(exp_df, use_container_width=True)
            csv_exp = exp_df.to_csv(index=False).encode('utf-8')
            st.download_button("📥 Download Benchmark Logs as CSV", csv_exp, "model_experiments.csv", "text/csv")

    with tab_db2:
        st.markdown("#### Recent Live City Lookup History")
        live_logs_df = get_live_query_logs()
        if live_logs_df.empty:
            st.info("No live queries logged yet. Perform a search in Tab 5.")
        else:
            st.dataframe(live_logs_df, use_container_width=True)

    with tab_db3:
        st.markdown("#### Data Preprocessing & Hygiene Report")
        if audit_report:
            st.json(audit_report)
        else:
            st.info("No audit report generated.")
