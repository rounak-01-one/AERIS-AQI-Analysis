"""
VayuDrishti (वायुदृष्टि) - Statistical Analytics & Multi-City Comparative Engine Module
Computes KPIs, city rankings, seasonal patterns, pollutant ratios, and correlation matrices.
"""

from typing import Dict, Any, List, Optional
import pandas as pd
import numpy as np
from utils.helpers import get_aqi_category

POLLUTANTS_LIST = ["PM2.5", "PM10", "NO", "NO2", "NOx", "NH3", "CO", "SO2", "O3", "Benzene", "Toluene", "Xylene"]


def filter_by_date_and_city(
    df: pd.DataFrame,
    city: Optional[str] = None,
    start_date: Optional[Any] = None,
    end_date: Optional[Any] = None
) -> pd.DataFrame:
    """Filter dataframe by city and date boundaries."""
    filtered = df.copy()
    if city and city != "All Cities" and "City" in filtered.columns:
        filtered = filtered[filtered["City"] == city]
    if "Date" in filtered.columns:
        if start_date:
            filtered = filtered[filtered["Date"] >= pd.to_datetime(start_date)]
        if end_date:
            filtered = filtered[filtered["Date"] <= pd.to_datetime(end_date)]
    return filtered


def get_city_kpis(
    df: pd.DataFrame,
    city: str,
    start_date: Optional[Any] = None,
    end_date: Optional[Any] = None
) -> Dict[str, Any]:
    """
    Computes primary performance indicators for a single city over the given date range.
    """
    sub = filter_by_date_and_city(df, city=city, start_date=start_date, end_date=end_date)
    if sub.empty or "AQI" not in sub.columns:
        return {}

    sub = sub.sort_values(by="Date")
    latest_row = sub.iloc[-1]
    latest_aqi = float(latest_row["AQI"])
    latest_cat, latest_color = get_aqi_category(latest_aqi)

    avg_aqi = float(sub["AQI"].mean())
    max_idx = sub["AQI"].idxmax()
    min_idx = sub["AQI"].idxmin()
    max_row = sub.loc[max_idx]
    min_row = sub.loc[min_idx]

    # Calculate 7-day and 30-day moving averages
    sub["MA_7"] = sub["AQI"].rolling(window=7, min_periods=1).mean()
    sub["MA_30"] = sub["AQI"].rolling(window=30, min_periods=1).mean()

    # Good / Satisfactory days percentage (AQI <= 100)
    good_days_pct = (sub["AQI"] <= 100).mean() * 100.0
    severe_days_pct = (sub["AQI"] >= 301).mean() * 100.0

    # Determine dominant pollutant (highest average concentration relative to typical values)
    available_p = [p for p in ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3"] if p in sub.columns]
    dominant_pollutant = "PM2.5"
    if available_p:
        # Normalize by median to find which is most elevated
        means = sub[available_p].mean()
        dominant_pollutant = means.idxmax()

    # Particulate ratio: PM2.5 / PM10
    pm_ratio = np.nan
    if "PM2.5" in sub.columns and "PM10" in sub.columns:
        valid_pm = sub[(sub["PM10"] > 0) & (sub["PM2.5"] >= 0)]
        if not valid_pm.empty:
            pm_ratio = (valid_pm["PM2.5"] / valid_pm["PM10"]).mean()

    return {
        "city": city,
        "total_days": len(sub),
        "latest_date": str(latest_row["Date"].strftime("%Y-%m-%d")),
        "latest_aqi": round(latest_aqi, 1),
        "latest_category": latest_cat,
        "latest_color": latest_color,
        "avg_aqi": round(avg_aqi, 1),
        "max_aqi": round(float(max_row["AQI"]), 1),
        "max_date": str(max_row["Date"].strftime("%Y-%m-%d")),
        "min_aqi": round(float(min_row["AQI"]), 1),
        "min_date": str(min_row["Date"].strftime("%Y-%m-%d")),
        "ma_7": round(float(sub["MA_7"].iloc[-1]), 1),
        "ma_30": round(float(sub["MA_30"].iloc[-1]), 1),
        "good_days_pct": round(good_days_pct, 1),
        "severe_days_pct": round(severe_days_pct, 1),
        "dominant_pollutant": dominant_pollutant,
        "pm_ratio": round(float(pm_ratio), 2) if not pd.isna(pm_ratio) else "N/A"
    }


def get_city_rankings(
    df: pd.DataFrame,
    start_date: Optional[Any] = None,
    end_date: Optional[Any] = None
) -> pd.DataFrame:
    """
    Ranks all cities in the dataset from cleanest (lowest average AQI) to most polluted.
    """
    filtered = filter_by_date_and_city(df, city=None, start_date=start_date, end_date=end_date)
    if filtered.empty or "City" not in filtered.columns or "AQI" not in filtered.columns:
        return pd.DataFrame()

    records = []
    for city, grp in filtered.groupby("City"):
        if grp["AQI"].dropna().empty:
            continue
        avg_aqi = grp["AQI"].mean()
        max_aqi = grp["AQI"].max()
        good_pct = (grp["AQI"] <= 100).mean() * 100
        severe_pct = (grp["AQI"] >= 301).mean() * 100
        category, color = get_aqi_category(avg_aqi)

        records.append({
            "City": city,
            "Average AQI": round(avg_aqi, 1),
            "Peak AQI": round(max_aqi, 1),
            "Status": category,
            "Good Days (%)": round(good_pct, 1),
            "Severe Days (%)": round(severe_pct, 1),
            "Monitored Days": len(grp)
        })

    rank_df = pd.DataFrame(records)
    if not rank_df.empty:
        rank_df.sort_values(by="Average AQI", ascending=True, inplace=True)
        rank_df.reset_index(drop=True, inplace=True)
        rank_df.index = rank_df.index + 1
        rank_df.index.name = "Rank"
    return rank_df


def compare_cities(
    df: pd.DataFrame,
    cities: List[str],
    start_date: Optional[Any] = None,
    end_date: Optional[Any] = None
) -> pd.DataFrame:
    """
    Compares selected cities side-by-side across identical date ranges.
    """
    records = []
    for city in cities:
        kpis = get_city_kpis(df, city, start_date=start_date, end_date=end_date)
        if kpis:
            records.append({
                "City": kpis["city"],
                "Average AQI": kpis["avg_aqi"],
                "Max AQI": kpis["max_aqi"],
                "Min AQI": kpis["min_aqi"],
                "Current AQI": kpis["latest_aqi"],
                "Category": kpis["latest_category"],
                "Good Days (%)": kpis["good_days_pct"],
                "Severe Days (%)": kpis["severe_days_pct"],
                "Dominant Pollutant": kpis["dominant_pollutant"],
                "PM2.5/PM10 Ratio": kpis["pm_ratio"],
                "Days Analyzed": kpis["total_days"]
            })
    return pd.DataFrame(records)


def get_seasonal_trends(df: pd.DataFrame, city: str) -> pd.DataFrame:
    """
    Aggregates pollution by Indian season:
    - Winter: Dec, Jan, Feb
    - Summer: Mar, Apr, May
    - Monsoon: Jun, Jul, Aug, Sep
    - Post-Monsoon / Autumn: Oct, Nov
    """
    sub = df[df["City"] == city].copy()
    if sub.empty or "Date" not in sub.columns or "AQI" not in sub.columns:
        return pd.DataFrame()

    def map_season(month: int) -> str:
        if month in [12, 1, 2]:
            return "Winter (Dec–Feb)"
        elif month in [3, 4, 5]:
            return "Summer (Mar–May)"
        elif month in [6, 7, 8, 9]:
            return "Monsoon (Jun–Sep)"
        else:
            return "Post-Monsoon (Oct–Nov)"

    sub["Month"] = sub["Date"].dt.month
    sub["Season"] = sub["Month"].apply(map_season)

    cols_to_agg = [c for c in ["AQI", "PM2.5", "PM10", "NO2", "SO2", "CO", "O3"] if c in sub.columns]
    seasonal = sub.groupby("Season")[cols_to_agg].agg(["mean", "max"]).round(1)
    return seasonal


def get_pollutant_correlations(df: pd.DataFrame, city: Optional[str] = None) -> pd.DataFrame:
    """
    Computes Pearson correlation matrix between all available pollutants.
    """
    sub = df.copy()
    if city and city != "All Cities":
        sub = sub[sub["City"] == city]
    available = [c for c in ["AQI", "PM2.5", "PM10", "NO", "NO2", "NOx", "NH3", "CO", "SO2", "O3"] if c in sub.columns]
    if len(available) < 2:
        return pd.DataFrame()
    return sub[available].corr().round(2)
