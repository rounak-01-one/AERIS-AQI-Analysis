"""
Integration test suite for FastAPI backend endpoints.
"""

import unittest
from starlette.testclient import TestClient
from api import app


class TestAPI(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_metadata_endpoint(self):
        response = self.client.get("/api/metadata")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "success")
        self.assertIn("Delhi", data["cities"])
        self.assertGreater(data["total_records"], 0)

    def test_overview_endpoint(self):
        response = self.client.get("/api/overview")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("kpis", data)
        self.assertIn("national_avg_aqi", data["kpis"])
        self.assertIn("rankings", data)
        self.assertGreater(len(data["rankings"]), 0)

    def test_city_detail_endpoint(self):
        response = self.client.get("/api/city/Delhi")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("kpis", data)
        self.assertEqual(data["kpis"]["city"], "Delhi")
        self.assertIn("timeline", data)
        self.assertGreater(len(data["timeline"]), 0)

    def test_compare_endpoint(self):
        response = self.client.get("/api/compare?cities=Delhi,Mumbai,Bengaluru")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("summary", data)
        self.assertEqual(len(data["summary"]), 3)
        self.assertIn("radar", data)

    def test_trends_endpoint(self):
        response = self.client.get("/api/trends?city=Delhi")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("monthly", data)
        self.assertIn("seasonal", data)
        self.assertIn("correlation", data)

    def test_predict_endpoint(self):
        response = self.client.get("/api/predict?city=Delhi&model_choice=Random Forest Regressor")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("metrics", data)
        self.assertGreaterEqual(data["metrics"]["r2_score"], 0.90)
        self.assertIn("series", data)

    def test_data_endpoint(self):
        response = self.client.get("/api/data?page=1&page_size=10")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(len(data["records"]), 10)
        self.assertGreater(data["total_records"], 0)


if __name__ == "__main__":
    unittest.main()
