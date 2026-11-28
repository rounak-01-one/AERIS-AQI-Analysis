"""
VayuDrishti (वायुदृष्टि) - Data Ingestion & Schema Normalizer Module
Handles loading of local Kaggle dataset, user-uploaded CSVs, or built-in demo fallback.
Normalizes heterogeneous column names to standard CPCB schema.
"""

import os
import re
from typing import Tuple, Dict, Any, Optional
import pandas as pd
from utils.helpers import POLLUTANT_ALIASES

DEFAULT_DATASET_PATH = os.path.join("data", "city_day.csv")
DEMO_DATASET_PATH = os.path.join("data", "sample_demo_data.csv")

STANDARD_COLUMNS = [
    "City", "Date", "PM2.5", "PM10", "NO", "NO2", "NOx", "NH3",
    "CO", "SO2", "O3", "Benzene", "Toluene", "Xylene", "AQI", "AQI_Bucket"
]


def normalize_columns(columns: list) -> Dict[str, str]:
    """
    Maps incoming column variations (e.g. 'pm_25', 'pm 2.5', 'pm25')
    to standard CPCB column names.
    """
    mapping = {}
    for col in columns:
        cleaned = re.sub(r"[\s_]+", "", str(col).strip().lower())
        if cleaned in POLLUTANT_ALIASES:
            mapping[col] = POLLUTANT_ALIASES[cleaned]
        else:
            lower_col = str(col).strip().lower()
            if lower_col in POLLUTANT_ALIASES:
                mapping[col] = POLLUTANT_ALIASES[lower_col]
            else:
                mapping[col] = str(col).strip()
    return mapping


def load_dataset(
    file_path: Optional[str] = None,
    uploaded_file: Optional[Any] = None
) -> Tuple[Optional[pd.DataFrame], Dict[str, Any]]:
    """
    Load dataset from an uploaded file, specific path, or fallback to demo dataset.
    """
    metadata: Dict[str, Any] = {
        "status": "pending",
        "is_demo": False,
        "source": "",
        "row_count": 0,
        "cities": [],
        "min_date": None,
        "max_date": None,
        "available_pollutants": [],
        "message": ""
    }

    df = None

    # 1. User uploaded CSV via Streamlit
    if uploaded_file is not None:
        try:
            df = pd.read_csv(uploaded_file)
            source_name = getattr(uploaded_file, "name", "Uploaded File")
            metadata["is_demo"] = False
            metadata["source"] = f"Custom Upload: {source_name}"
        except Exception as e:
            metadata["status"] = "error"
            metadata["message"] = f"Failed to read uploaded file: {str(e)}"
            return None, metadata

    # 2. Specific file path or default Kaggle file
    elif file_path and os.path.exists(file_path):
        try:
            df = pd.read_csv(file_path)
            metadata["is_demo"] = False
            metadata["source"] = f"Local File: {os.path.basename(file_path)}"
        except Exception as e:
            metadata["status"] = "error"
            metadata["message"] = f"Failed to read {file_path}: {str(e)}"
            return None, metadata

    elif os.path.exists(DEFAULT_DATASET_PATH):
        try:
            df = pd.read_csv(DEFAULT_DATASET_PATH)
            metadata["is_demo"] = False
            metadata["source"] = "Kaggle Dataset (data/city_day.csv)"
        except Exception as e:
            metadata["status"] = "error"
            metadata["message"] = f"Failed to read Kaggle dataset: {str(e)}"
            return None, metadata

    # 3. Fallback to built-in verified demo dataset
    elif os.path.exists(DEMO_DATASET_PATH):
        try:
            df = pd.read_csv(DEMO_DATASET_PATH)
            metadata["is_demo"] = True
            metadata["source"] = "Built-in Multi-City Demo Data (Delhi, Mumbai, Bengaluru, Kolkata, Chennai, Hyderabad)"
        except Exception as e:
            metadata["status"] = "error"
            metadata["message"] = f"Failed to read demo dataset: {str(e)}"
            return None, metadata
    else:
        metadata["status"] = "error"
        metadata["message"] = (
            "No dataset found. Please place 'city_day.csv' in the 'data/' directory "
            "or upload a CSV file."
        )
        return None, metadata

    # Normalize column names
    col_map = normalize_columns(df.columns.tolist())
    df = df.rename(columns=col_map)

    # Ensure City exists
    if "City" not in df.columns:
        df["City"] = "Area 1"

    # Ensure Date exists
    if "Date" in df.columns:
        try:
            df["Date"] = pd.to_datetime(df["Date"], errors="coerce")
            df = df.dropna(subset=["Date"])
            df = df.sort_values(by=["City", "Date"])
            metadata["min_date"] = df["Date"].min()
            metadata["max_date"] = df["Date"].max()
        except Exception:
            pass

    # Extract available pollutants
    pollutant_candidates = ["PM2.5", "PM10", "NO", "NO2", "NOx", "NH3", "CO", "SO2", "O3", "Benzene", "Toluene", "Xylene"]
    found_pollutants = [p for p in pollutant_candidates if p in df.columns]

    metadata["status"] = "success"
    metadata["row_count"] = len(df)
    metadata["cities"] = sorted(df["City"].dropna().unique().tolist())
    metadata["available_pollutants"] = found_pollutants
    
    if metadata["is_demo"]:
        metadata["message"] = (
            "ℹ️ Loaded built-in demonstration dataset (6 major Indian metros, 2019–2020). "
            "Place 'city_day.csv' in 'data/' to analyze the full 26-city Kaggle dataset."
        )
    else:
        metadata["message"] = f"✅ Successfully loaded {len(df):,} records from {metadata['source']}."

    return df, metadata
