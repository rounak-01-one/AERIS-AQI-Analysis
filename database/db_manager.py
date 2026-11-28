"""
VayuDrishti (वायुदृष्टि) - SQLite Experiment Logging & Persistence Layer
Stores model training benchmarks, evaluation metrics, and on-demand city queries.
Zero external server setup required (uses Python's built-in sqlite3).
"""

import os
import sqlite3
from datetime import datetime
from typing import Optional, Dict, Any
import pandas as pd

DEFAULT_DB_PATH = os.path.join("database", "air_quality.db")


def get_connection(db_path: str = DEFAULT_DB_PATH) -> sqlite3.Connection:
    """Creates directory if needed and returns SQLite connection."""
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    return sqlite3.connect(db_path)


def init_db(db_path: str = DEFAULT_DB_PATH) -> None:
    """Initializes the database schema if tables do not already exist."""
    conn = get_connection(db_path)
    cursor = conn.cursor()

    # Table 1: Model Experiments & Benchmarks
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS model_experiments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        city TEXT NOT NULL,
        model_name TEXT NOT NULL,
        r2_score REAL NOT NULL,
        mae REAL NOT NULL,
        rmse REAL NOT NULL,
        mape REAL NOT NULL,
        category_accuracy REAL,
        train_samples INTEGER,
        test_samples INTEGER,
        notes TEXT
    )
    """)

    # Table 2: Live City Lookup History
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS live_queries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        city TEXT NOT NULL,
        state TEXT,
        aqi REAL,
        bucket TEXT,
        coordinates TEXT
    )
    """)

    conn.commit()
    conn.close()


def log_model_experiment(
    city: str,
    model_name: str,
    metrics: Dict[str, float],
    train_samples: int,
    test_samples: int,
    notes: str = "",
    db_path: str = DEFAULT_DB_PATH
) -> int:
    """Logs a completed machine learning experiment to the database."""
    init_db(db_path)
    conn = get_connection(db_path)
    cursor = conn.cursor()

    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    cursor.execute("""
    INSERT INTO model_experiments (
        timestamp, city, model_name, r2_score, mae, rmse, mape, category_accuracy, train_samples, test_samples, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        now_str,
        city,
        model_name,
        metrics.get("r2_score", 0.0),
        metrics.get("mae", 0.0),
        metrics.get("rmse", 0.0),
        metrics.get("mape", 0.0),
        metrics.get("category_accuracy", 0.0),
        train_samples,
        test_samples,
        notes
    ))

    row_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return row_id


def log_live_query(
    city: str,
    state: str,
    aqi: float,
    bucket: str,
    coordinates: str = "",
    db_path: str = DEFAULT_DB_PATH
) -> int:
    """Logs an on-demand live city search query."""
    init_db(db_path)
    conn = get_connection(db_path)
    cursor = conn.cursor()

    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    cursor.execute("""
    INSERT INTO live_queries (timestamp, city, state, aqi, bucket, coordinates)
    VALUES (?, ?, ?, ?, ?, ?)
    """, (now_str, city, state, aqi, bucket, coordinates))

    row_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return row_id


def get_experiment_logs(db_path: str = DEFAULT_DB_PATH, limit: int = 50) -> pd.DataFrame:
    """Retrieves experiment benchmarks from SQLite."""
    init_db(db_path)
    conn = get_connection(db_path)
    try:
        df = pd.read_sql_query(
            f"SELECT id, timestamp, city, model_name, r2_score, mae, rmse, mape, category_accuracy, train_samples, test_samples FROM model_experiments ORDER BY id DESC LIMIT {limit}",
            conn
        )
    except Exception:
        df = pd.DataFrame()
    finally:
        conn.close()
    return df


def get_live_query_logs(db_path: str = DEFAULT_DB_PATH, limit: int = 50) -> pd.DataFrame:
    """Retrieves live query logs from SQLite."""
    init_db(db_path)
    conn = get_connection(db_path)
    try:
        df = pd.read_sql_query(
            f"SELECT id, timestamp, city, state, aqi, bucket, coordinates FROM live_queries ORDER BY id DESC LIMIT {limit}",
            conn
        )
    except Exception:
        df = pd.DataFrame()
    finally:
        conn.close()
    return df
