"""
VayuDrishti (वायुदृष्टि) - Interactive Plotly Visualizations & CPCB Aesthetics Module
Generates high-performance interactive charts: CPCB color gauges, time-series with range sliders,
multi-city comparison radars, seasonal heatmaps, and actual vs. predicted curves.
"""

from typing import List, Optional
import numpy as np
import pandas as pd
import plotly.graph_objects as go
import plotly.express as px
from utils.helpers import AQI_CATEGORIES, get_aqi_category


def create_cpcb_gauge(aqi_val: float, bucket: str, title: str = "National AQI") -> go.Figure:
    """
    Renders an interactive semi-circular gauge calibrated with official Indian CPCB color bands.
    """
    if aqi_val is None or pd.isna(aqi_val):
        display_val = 0
        bucket_label = "No Data"
        bar_color = "#9CA3AF"
    else:
        display_val = min(500, max(0, float(aqi_val)))
        bucket_label = bucket
        _, bar_color = get_aqi_category(display_val)

    fig = go.Figure(go.Indicator(
        mode="gauge+number",
        value=display_val,
        domain={'x': [0, 1], 'y': [0, 1]},
        title={'text': f"<b>{title}</b><br><span style='font-size:16px;color:{bar_color}'>● {bucket_label}</span>", 'font': {'size': 20}},
        number={'suffix': "", 'font': {'size': 44, 'color': '#111827'}},
        gauge={
            'axis': {'range': [0, 500], 'tickwidth': 1.5, 'tickcolor': "#4B5563", 'tickvals': [0, 50, 100, 200, 300, 400, 500]},
            'bar': {'color': bar_color, 'thickness': 0.3},
            'bgcolor': "white",
            'borderwidth': 2,
            'bordercolor': "#E5E7EB",
            'steps': [
                {'range': [0, 50], 'color': '#d1fae5'},       # Good
                {'range': [50, 100], 'color': '#ecfccb'},     # Satisfactory
                {'range': [100, 200], 'color': '#fef9c3'},    # Moderate
                {'range': [200, 300], 'color': '#ffedd5'},    # Poor
                {'range': [300, 400], 'color': '#fee2e2'},    # Very Poor
                {'range': [400, 500], 'color': '#f5d0fe'},    # Severe
            ],
            'threshold': {
                'line': {'color': "#1F2937", 'width': 4},
                'thickness': 0.75,
                'value': display_val
            }
        }
    ))

    fig.update_layout(
        height=280,
        margin=dict(l=20, r=20, t=50, b=20),
        paper_bgcolor="rgba(0,0,0,0)",
        font={'family': "Inter, Segoe UI, sans-serif"}
    )
    return fig


def plot_aqi_trend(df: pd.DataFrame, city: str, show_ma: bool = True) -> go.Figure:
    """
    Renders an interactive daily AQI line chart with 7-day and 30-day moving averages,
    range slider, and CPCB category threshold shading.
    """
    sub = df[df["City"] == city].sort_values(by="Date").copy()
    if sub.empty or "AQI" not in sub.columns:
        return go.Figure()

    sub["MA_7"] = sub["AQI"].rolling(window=7, min_periods=1).mean()
    sub["MA_30"] = sub["AQI"].rolling(window=30, min_periods=1).mean()

    fig = go.Figure()

    # Raw Daily AQI Scatter/Line
    fig.add_trace(go.Scatter(
        x=sub["Date"],
        y=sub["AQI"],
        name="Daily AQI",
        mode="lines",
        line=dict(color="#9CA3AF", width=1),
        opacity=0.6,
        hovertemplate="<b>Date:</b> %{x|%Y-%m-%d}<br><b>Daily AQI:</b> %{y:.1f}<extra></extra>"
    ))

    # 7-Day Moving Average
    if show_ma:
        fig.add_trace(go.Scatter(
            x=sub["Date"],
            y=sub["MA_7"],
            name="7-Day Moving Avg",
            mode="lines",
            line=dict(color="#2563EB", width=2.5),
            hovertemplate="<b>7-Day MA:</b> %{y:.1f}<extra></extra>"
        ))

        # 30-Day Moving Average
        fig.add_trace(go.Scatter(
            x=sub["Date"],
            y=sub["MA_30"],
            name="30-Day Trend",
            mode="lines",
            line=dict(color="#10B981", width=3, dash="dot"),
            hovertemplate="<b>30-Day MA:</b> %{y:.1f}<extra></extra>"
        ))

    # Add CPCB category reference lines
    fig.add_hline(y=50, line_dash="dash", line_color="#009665", annotation_text="Good (50)", annotation_position="top left")
    fig.add_hline(y=100, line_dash="dash", line_color="#79c043", annotation_text="Satisfactory (100)", annotation_position="top left")
    fig.add_hline(y=200, line_dash="dash", line_color="#fcd404", annotation_text="Moderate (200)", annotation_position="top left")
    fig.add_hline(y=300, line_dash="dash", line_color="#f6851f", annotation_text="Poor (300)", annotation_position="top left")
    fig.add_hline(y=400, line_dash="dash", line_color="#e52427", annotation_text="Very Poor (400)", annotation_position="top left")

    fig.update_layout(
        title=f"<b>Historical AQI Trend & Smoothing — {city}</b>",
        xaxis_title="Timeline",
        yaxis_title="Air Quality Index (AQI)",
        template="plotly_white",
        hovermode="x unified",
        height=450,
        margin=dict(l=40, r=40, t=60, b=40),
        xaxis=dict(
            rangeselector=dict(
                buttons=list([
                    dict(count=1, label="1m", step="month", stepmode="backward"),
                    dict(count=6, label="6m", step="month", stepmode="backward"),
                    dict(count=1, label="1y", step="year", stepmode="backward"),
                    dict(step="all", label="All")
                ])
            ),
            rangeslider=dict(visible=True),
            type="date"
        ),
        legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1)
    )
    return fig


def plot_city_rankings_bar(rank_df: pd.DataFrame) -> go.Figure:
    """
    Horizontal bar chart of average AQI across cities with CPCB category colors.
    """
    if rank_df.empty:
        return go.Figure()

    df_sorted = rank_df.sort_values(by="Average AQI", ascending=True).copy()
    
    # Assign colors dynamically
    colors = [get_aqi_category(val)[1] for val in df_sorted["Average AQI"]]

    fig = go.Figure(go.Bar(
        x=df_sorted["Average AQI"],
        y=df_sorted["City"],
        orientation='h',
        marker=dict(color=colors, line=dict(color="#1F2937", width=0.5)),
        text=df_sorted["Average AQI"].apply(lambda v: f" {v:.1f}"),
        textposition="outside",
        hovertemplate="<b>%{y}</b><br>Average AQI: %{x:.1f}<br>Category: %{customdata}<extra></extra>",
        customdata=df_sorted["Status"]
    ))

    fig.update_layout(
        title="<b>City Cleanliness Ranking (Cleanest to Most Polluted)</b>",
        xaxis_title="Average AQI",
        yaxis_title="City",
        template="plotly_white",
        height=max(400, len(df_sorted) * 32),
        margin=dict(l=100, r=50, t=60, b=40)
    )
    return fig


def plot_pollutant_radar(df: pd.DataFrame, cities: List[str]) -> go.Figure:
    """
    Interactive radar chart comparing normalized pollutant signatures across cities.
    """
    pollutants = ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3"]
    available_p = [p for p in pollutants if p in df.columns]
    if len(available_p) < 3 or not cities:
        return go.Figure()

    fig = go.Figure()

    # Pre-calculate max for normalisation so all axes are 0 to 100%
    max_vals = {p: df[p].quantile(0.95) for p in available_p}

    for city in cities:
        sub = df[df["City"] == city]
        if sub.empty:
            continue
        vals = []
        for p in available_p:
            m = max_vals[p]
            v = sub[p].mean()
            norm = (v / m * 100.0) if m > 0 else 0
            vals.append(min(120.0, norm))
        
        # Close radar loop
        vals_closed = vals + [vals[0]]
        labels_closed = available_p + [available_p[0]]

        fig.add_trace(go.Scatterpolar(
            r=vals_closed,
            theta=labels_closed,
            fill='toself',
            name=city,
            opacity=0.6,
            hovertemplate=f"<b>{city}</b><br>%{{theta}}: %{{r:.1f}}% of baseline<extra></extra>"
        ))

    fig.update_layout(
        polar=dict(
            radialaxis=dict(visible=True, range=[0, 120], ticksuffix="%")
        ),
        title="<b>Multi-City Pollutant Fingerprint Radar (Relative Intensity)</b>",
        template="plotly_white",
        height=450,
        legend=dict(orientation="h", yanchor="bottom", y=-0.2, xanchor="center", x=0.5)
    )
    return fig


def plot_seasonal_heatmap(df: pd.DataFrame, city: str) -> go.Figure:
    """
    2D Matrix heatmap showing pollution intensity across Month vs Day of Week.
    """
    sub = df[df["City"] == city].copy()
    if sub.empty or "Date" not in sub.columns or "AQI" not in sub.columns:
        return go.Figure()

    sub["Month"] = sub["Date"].dt.month_name()
    sub["Day"] = sub["Date"].dt.day_name()

    month_order = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
    day_order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

    matrix = sub.pivot_table(index="Day", columns="Month", values="AQI", aggfunc="mean").round(1)
    # Reindex
    matrix = matrix.reindex(index=day_order, columns=[m for m in month_order if m in matrix.columns])

    fig = px.imshow(
        matrix,
        labels=dict(x="Month", y="Day of Week", color="AQI"),
        color_continuous_scale="YlOrRd",
        aspect="auto"
    )

    fig.update_layout(
        title=f"<b>Seasonal & Weekly AQI Heatmap Matrix — {city}</b>",
        template="plotly_white",
        height=380,
        margin=dict(l=60, r=40, t=60, b=40)
    )
    return fig


def plot_prediction_curve(results_df: pd.DataFrame, model_name: str, r2_score: float) -> go.Figure:
    """
    Dual curve plotting Actual AQI vs Predicted AQI across the testing set.
    """
    if results_df.empty:
        return go.Figure()

    fig = go.Figure()

    fig.add_trace(go.Scatter(
        x=results_df["Date"],
        y=results_df["Actual_AQI"],
        name="Actual AQI",
        mode="lines+markers",
        line=dict(color="#111827", width=2),
        marker=dict(size=4),
        hovertemplate="<b>Date:</b> %{x|%Y-%m-%d}<br><b>Actual AQI:</b> %{y:.1f}<extra></extra>"
    ))

    fig.add_trace(go.Scatter(
        x=results_df["Date"],
        y=results_df["Predicted_AQI"],
        name=f"Predicted ({model_name})",
        mode="lines",
        line=dict(color="#059669", width=2.5, dash="dash"),
        hovertemplate="<b>Predicted AQI:</b> %{y:.1f}<extra></extra>"
    ))

    fig.update_layout(
        title=f"<b>Actual vs. Predicted AQI Testing Curve — {model_name} (R² = {r2_score:.4f})</b>",
        xaxis_title="Chronological Test Dates",
        yaxis_title="Air Quality Index (AQI)",
        template="plotly_white",
        hovermode="x unified",
        height=450,
        margin=dict(l=40, r=40, t=60, b=40),
        legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1)
    )
    return fig


def plot_live_forecast_trend(forecast_df: pd.DataFrame, city: str) -> go.Figure:
    """
    Renders 7-day hourly live atmospheric forecast for on-demand city queries.
    """
    if forecast_df.empty:
        return go.Figure()

    fig = go.Figure()

    fig.add_trace(go.Scatter(
        x=forecast_df["Timestamp"],
        y=forecast_df["Estimated_AQI"],
        name="Projected AQI",
        mode="lines",
        line=dict(color="#2563EB", width=2.5),
        fill="tozeroy",
        fillcolor="rgba(37, 99, 235, 0.1)",
        hovertemplate="<b>Time:</b> %{x|%a, %b %d %H:%M}<br><b>Estimated AQI:</b> %{y:.1f}<extra></extra>"
    ))

    fig.update_layout(
        title=f"<b>Live 7-Day Atmospheric Trend Forecast — {city}</b>",
        xaxis_title="Date & Hour (Asia/Kolkata)",
        yaxis_title="Estimated AQI",
        template="plotly_white",
        height=380,
        margin=dict(l=40, r=40, t=60, b=40)
    )
    return fig
