"""
Unit tests for Machine Learning features, model evaluation, and policy simulation.
"""

import unittest
import pandas as pd
from modules.data_loader import load_dataset
from modules.preprocessing import clean_air_data
from modules.prediction import build_time_series_features, train_and_evaluate_models, simulate_policy_intervention


class TestPrediction(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        df, _ = load_dataset()
        cls.cleaned_df, _ = clean_air_data(df)

    def test_feature_engineering(self):
        data, feature_cols = build_time_series_features(self.cleaned_df, "Delhi")
        self.assertFalse(data.empty)
        # Verify required lag features exist
        self.assertIn("AQI_Lag_1", feature_cols)
        self.assertIn("AQI_Lag_7", feature_cols)
        self.assertIn("AQI_Roll_Mean_7", feature_cols)
        self.assertIn("Target_AQI_Next_Day", data.columns)
        self.assertFalse(data["Target_AQI_Next_Day"].isna().any())

    def test_random_forest_training_and_accuracy(self):
        results = train_and_evaluate_models(self.cleaned_df, "Delhi", "Random Forest Regressor")
        self.assertNotIn("error", results)
        metrics = results["metrics"]
        
        # Verify high predictive fidelity (R² >= 0.90 on demo time series)
        self.assertGreaterEqual(metrics["r2_score"], 0.90)
        self.assertLessEqual(metrics["mape"], 15.0)
        self.assertGreaterEqual(metrics["category_accuracy"], 85.0)
        
        # Verify predictions output dataframe
        self.assertIn("Actual_AQI", results["predictions"].columns)
        self.assertIn("Predicted_AQI", results["predictions"].columns)

    def test_policy_simulation(self):
        results = train_and_evaluate_models(self.cleaned_df, "Delhi", "Random Forest Regressor")
        sim_res = simulate_policy_intervention(
            model=results["model"],
            latest_features=results["latest_features"],
            feature_cols=results["feature_cols"],
            reductions={"PM2.5": 30.0, "PM10": 25.0, "NO2": 40.0}
        )
        self.assertNotIn("error", sim_res)
        # Policy reduction should decrease or maintain AQI
        self.assertLessEqual(sim_res["simulated_aqi"], sim_res["baseline_aqi"])
        self.assertGreaterEqual(sim_res["percentage_improvement"], 0.0)


if __name__ == "__main__":
    unittest.main()
