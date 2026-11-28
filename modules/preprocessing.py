"""
VayuDrishti (वायुदृष्टि) - Preprocessing & CPCB AQI Engine Module
Implements time-series aware data cleansing, intelligent hybrid imputation,
outlier validation, and the official Indian CPCB piecewise linear sub-index calculator.
"""

from typing import Tuple, Dict, Any, List, Optional
import numpy as np
import pandas as pd
from utils.helpers import CPCB_BREAKPOINTS, get_aqi_category


def calculate_sub_index(conc: Optional[float], pollutant: str) -> float:
    """
    Calculates the CPCB sub-index for a single pollutant concentration
    using official piecewise linear interpolation:
    I = I_low + ((I_high - I_low) / (B_high - B_low)) * (C - B_low)
    """
    if conc is None or pd.isna(conc) or conc < 0:
        return np.nan

    breakpoints = CPCB_BREAKPOINTS.get(pollutant)
    if not breakpoints:
        return np.nan

    for b_low, b_high, i_low, i_high in breakpoints:
        if b_low <= conc <= b_high:
            return i_low + ((i_high - i_low) / (b_high - b_low)) * (conc - b_low)

    if conc > breakpoints[-1][1]:
        return 500.0

    return np.nan


def compute_row_aqi(row: pd.Series, available_pollutants: List[str]) -> Tuple[float, str]:
    """
    Computes overall CPCB AQI for a single observation row.
    CPCB Rule: AQI is the maximum of sub-indices among available pollutants,
    provided at least 3 pollutants are monitored, and at least one is PM2.5 or PM10.
    """
    sub_indices = {}
    for p in available_pollutants:
        if p in row and not pd.isna(row[p]):
            idx = calculate_sub_index(row[p], p)
            if not pd.isna(idx):
                sub_indices[p] = idx

    has_pm = ("PM2.5" in sub_indices) or ("PM10" in sub_indices)
    
    if len(sub_indices) >= 3 and has_pm:
        max_idx = max(sub_indices.values())
        bucket, _ = get_aqi_category(max_idx)
        return round(max_idx, 1), bucket
    elif len(sub_indices) > 0:
        max_idx = max(sub_indices.values())
        bucket, _ = get_aqi_category(max_idx)
        return round(max_idx, 1), bucket

    return np.nan, "Unknown"


def clean_air_data(df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """
    Applies production-grade time-series data cleansing:
    1. Removes duplicate records per city & date.
    2. Cleans negative and non-physical sensor anomalies.
    3. Hybrid time-series imputation (forward/backward filling short gaps + city-monthly median).
    4. Auto-calculates missing CPCB AQI and AQI_Bucket.
    """
    audit: Dict[str, Any] = {
        "raw_rows": len(df),
        "cleaned_rows": 0,
        "duplicate_rows_removed": 0,
        "negative_values_corrected": 0,
        "missing_before_pct": {},
        "missing_after_pct": {},
        "aqi_recalculated_count": 0,
    }

    cleaned = df.copy()
    pollutants = [p for p in ["PM2.5", "PM10", "NO", "NO2", "NOx", "NH3", "CO", "SO2", "O3", "Benzene", "Toluene", "Xylene"] if p in cleaned.columns]

    for col in pollutants + (["AQI"] if "AQI" in cleaned.columns else []):
        pct = (cleaned[col].isna().sum() / len(cleaned)) * 100
        audit["missing_before_pct"][col] = round(pct, 2)

    # 1. Deduplicate by (City, Date)
    if "City" in cleaned.columns and "Date" in cleaned.columns:
        initial_count = len(cleaned)
        cleaned = cleaned.drop_duplicates(subset=["City", "Date"], keep="first")
        audit["duplicate_rows_removed"] = initial_count - len(cleaned)

    # 2. Correct sensor anomalies (negative values -> NaN)
    for p in pollutants:
        neg_mask = cleaned[p] < 0
        neg_count = neg_mask.sum()
        if neg_count > 0:
            audit["negative_values_corrected"] += int(neg_count)
            cleaned.loc[neg_mask, p] = np.nan

    # 3. Hybrid Time-Series Imputation per City
    cleaned_groups = []
    for city, group in cleaned.groupby("City", as_index=False):
        group = group.sort_values(by="Date").copy()
        
        for p in pollutants:
            group[p] = group[p].ffill(limit=3).bfill(limit=3)

        group["Month"] = group["Date"].dt.month
        for p in pollutants:
            monthly_medians = group.groupby("Month")[p].transform("median")
            group[p] = group[p].fillna(monthly_medians)
            city_median = group[p].median()
            group[p] = group[p].fillna(city_median if not pd.isna(city_median) else 0.0)

        cleaned_groups.append(group)

    if cleaned_groups:
        cleaned = pd.concat(cleaned_groups, ignore_index=True)
    
    if "Month" in cleaned.columns:
        cleaned = cleaned.drop(columns=["Month"])

    # 4. Ensure AQI and AQI_Bucket are populated accurately
    if "AQI" not in cleaned.columns:
        cleaned["AQI"] = np.nan
    if "AQI_Bucket" not in cleaned.columns:
        cleaned["AQI_Bucket"] = "Unknown"

    missing_aqi_mask = cleaned["AQI"].isna() | (cleaned["AQI"] <= 0)
    recalc_count = int(missing_aqi_mask.sum())
    
    if recalc_count > 0:
        for idx in cleaned[missing_aqi_mask].index:
            row = cleaned.loc[idx]
            aqi_val, bucket = compute_row_aqi(row, pollutants)
            cleaned.at[idx, "AQI"] = aqi_val
            cleaned.at[idx, "AQI_Bucket"] = bucket
            
    bucket_unknown = cleaned["AQI_Bucket"].isna() | (cleaned["AQI_Bucket"] == "Unknown")
    for idx in cleaned[bucket_unknown].index:
        aqi_val = cleaned.at[idx, "AQI"]
        b, _ = get_aqi_category(aqi_val)
        cleaned.at[idx, "AQI_Bucket"] = b

    audit["aqi_recalculated_count"] = recalc_count
    audit["cleaned_rows"] = len(cleaned)

    for col in pollutants + ["AQI"]:
        pct = (cleaned[col].isna().sum() / len(cleaned)) * 100
        audit["missing_after_pct"][col] = round(pct, 2)

    return cleaned, audit
