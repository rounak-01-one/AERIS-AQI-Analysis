"""
Unit tests for data preprocessing and CPCB AQI calculations.
"""

import unittest
import numpy as np
import pandas as pd
from modules.preprocessing import calculate_sub_index, compute_row_aqi, clean_air_data
from modules.data_loader import normalize_columns
from utils.helpers import get_aqi_category


class TestPreprocessing(unittest.TestCase):

    def test_cpcb_subindex_pm25(self):
        # Breakpoints for PM2.5: (0, 30, 0, 50), (30, 60, 50, 100)
        self.assertAlmostEqual(calculate_sub_index(0, "PM2.5"), 0.0)
        self.assertAlmostEqual(calculate_sub_index(30, "PM2.5"), 50.0)
        self.assertAlmostEqual(calculate_sub_index(60, "PM2.5"), 100.0)
        self.assertAlmostEqual(calculate_sub_index(90, "PM2.5"), 200.0)
        self.assertAlmostEqual(calculate_sub_index(120, "PM2.5"), 300.0)
        self.assertAlmostEqual(calculate_sub_index(250, "PM2.5"), 400.0)

    def test_cpcb_subindex_pm10(self):
        # Breakpoints for PM10: (0, 50, 0, 50), (50, 100, 50, 100)
        self.assertAlmostEqual(calculate_sub_index(50, "PM10"), 50.0)
        self.assertAlmostEqual(calculate_sub_index(100, "PM10"), 100.0)
        self.assertAlmostEqual(calculate_sub_index(250, "PM10"), 200.0)

    def test_aqi_category_mapping(self):
        cat, color = get_aqi_category(45)
        self.assertEqual(cat, "Good")
        cat, color = get_aqi_category(85)
        self.assertEqual(cat, "Satisfactory")
        cat, color = get_aqi_category(150)
        self.assertEqual(cat, "Moderate")
        cat, color = get_aqi_category(250)
        self.assertEqual(cat, "Poor")
        cat, color = get_aqi_category(350)
        self.assertEqual(cat, "Very Poor")
        cat, color = get_aqi_category(450)
        self.assertEqual(cat, "Severe")

    def test_column_normalizer(self):
        cols = ["pm25", "pm_10", "no_2", "OZONE", "City", "Date"]
        mapped = normalize_columns(cols)
        self.assertEqual(mapped["pm25"], "PM2.5")
        self.assertEqual(mapped["pm_10"], "PM10")
        self.assertEqual(mapped["no_2"], "NO2")
        self.assertEqual(mapped["OZONE"], "O3")

    def test_clean_air_data(self):
        # Create small test frame with deliberate missing & negative values
        raw = pd.DataFrame({
            "City": ["TestCity", "TestCity", "TestCity", "TestCity"],
            "Date": pd.to_datetime(["2020-01-01", "2020-01-01", "2020-01-02", "2020-01-03"]),
            "PM2.5": [50.0, 50.0, -10.0, np.nan],  # duplicate row, negative value, missing value
            "PM10": [100.0, 100.0, 120.0, 130.0],
            "NO2": [40.0, 40.0, 45.0, 42.0],
            "AQI": [np.nan, np.nan, np.nan, np.nan]
        })

        cleaned, audit = clean_air_data(raw)
        # Duplicate row should be removed: 4 -> 3 rows
        self.assertEqual(len(cleaned), 3)
        self.assertEqual(audit["duplicate_rows_removed"], 1)
        self.assertEqual(audit["negative_values_corrected"], 1)
        # Missing AQI should be auto-calculated
        self.assertFalse(cleaned["AQI"].isna().any())
        self.assertTrue((cleaned["AQI"] > 0).all())


if __name__ == "__main__":
    unittest.main()
