"""Build and verify standalone SQLite databases (chinook.db & olist_demo.db)."""

import sqlite3
import urllib.request
from pathlib import Path

import pandas as pd

from app.core.config import DATABASES_DIR, SERVER_ROOT

CHINOOK_URL = (
    "https://github.com/lerocha/chinook-database/raw/master/"
    "ChinookDatabase/DataSources/Chinook_Sqlite.sqlite"
)

OLIST_DDL = """
PRAGMA foreign_keys = OFF;

DROP TABLE IF EXISTS order_reviews;
DROP TABLE IF EXISTS order_payments;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS sellers;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS category_translation;
DROP TABLE IF EXISTS dim_geolocation;

CREATE TABLE category_translation (
    product_category_name TEXT PRIMARY KEY,
    product_category_name_english TEXT NOT NULL
);

CREATE TABLE dim_geolocation (
    geolocation_zip_code_prefix TEXT PRIMARY KEY,
    avg_lat REAL,
    avg_lng REAL,
    geolocation_city TEXT,
    geolocation_state TEXT
);

CREATE TABLE customers (
    customer_id TEXT PRIMARY KEY,
    customer_unique_id TEXT NOT NULL,
    customer_zip_code_prefix TEXT,
    customer_city TEXT,
    customer_state TEXT
);

CREATE TABLE sellers (
    seller_id TEXT PRIMARY KEY,
    seller_zip_code_prefix TEXT,
    seller_city TEXT,
    seller_state TEXT
);

CREATE TABLE products (
    product_id TEXT PRIMARY KEY,
    product_category_name TEXT,
    product_name_lenght REAL,
    product_description_lenght REAL,
    product_photos_qty REAL,
    product_weight_g REAL,
    product_length_cm REAL,
    product_height_cm REAL,
    product_width_cm REAL
);

CREATE TABLE orders (
    order_id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    order_status TEXT NOT NULL,
    order_purchase_timestamp TEXT NOT NULL,
    order_approved_at TEXT,
    order_delivered_carrier_date TEXT,
    order_delivered_customer_date TEXT,
    order_estimated_delivery_date TEXT NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

CREATE TABLE order_items (
    order_id TEXT NOT NULL,
    order_item_id INTEGER NOT NULL,
    product_id TEXT NOT NULL,
    seller_id TEXT NOT NULL,
    shipping_limit_date TEXT,
    price REAL NOT NULL,
    freight_value REAL NOT NULL,
    PRIMARY KEY (order_id, order_item_id),
    FOREIGN KEY (order_id) REFERENCES orders(order_id),
    FOREIGN KEY (product_id) REFERENCES products(product_id),
    FOREIGN KEY (seller_id) REFERENCES sellers(seller_id)
);

CREATE TABLE order_payments (
    order_id TEXT NOT NULL,
    payment_sequential INTEGER NOT NULL,
    payment_type TEXT NOT NULL,
    payment_installments INTEGER NOT NULL,
    payment_value REAL NOT NULL,
    PRIMARY KEY (order_id, payment_sequential),
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

CREATE TABLE order_reviews (
    review_id TEXT NOT NULL,
    order_id TEXT NOT NULL,
    review_score INTEGER NOT NULL,
    review_comment_title TEXT,
    review_comment_message TEXT,
    review_creation_date TEXT,
    review_answer_timestamp TEXT,
    PRIMARY KEY (review_id, order_id),
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

PRAGMA foreign_keys = ON;
"""

OLIST_INDEXES = """
CREATE INDEX IF NOT EXISTS idx_customers_unique ON customers(customer_unique_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status_purchase ON orders(order_status, order_purchase_timestamp);
CREATE INDEX IF NOT EXISTS idx_order_items_seller ON order_items(seller_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_order_payments_order ON order_payments(order_id);
CREATE INDEX IF NOT EXISTS idx_order_reviews_order ON order_reviews(order_id);
"""


def download_chinook(target_path: Path) -> Path:
    """Download Chinook_Sqlite.sqlite if not already present."""
    target_path.parent.mkdir(parents=True, exist_ok=True)
    if not target_path.exists() or target_path.stat().st_size == 0:
        urllib.request.urlretrieve(CHINOOK_URL, target_path)
    return target_path


def build_olist_demo(sample_dir: Path, db_path: Path) -> dict[str, int]:
    """Build compact standalone olist_demo.db from Olist sample CSV fixtures."""
    db_path.parent.mkdir(parents=True, exist_ok=True)
    if db_path.exists():
        db_path.unlink()

    zip_dtype = {
        "customer_zip_code_prefix": str,
        "seller_zip_code_prefix": str,
        "geolocation_zip_code_prefix": str,
    }

    trans_df = pd.read_csv(sample_dir / "product_category_name_translation.csv").drop_duplicates(
        subset=["product_category_name"]
    )
    geo_df = pd.read_csv(sample_dir / "olist_geolocation_dataset.csv", dtype=zip_dtype)
    geo_agg = (
        geo_df.groupby("geolocation_zip_code_prefix", as_index=False)
        .agg(
            avg_lat=("geolocation_lat", "mean"),
            avg_lng=("geolocation_lng", "mean"),
            geolocation_city=("geolocation_city", "first"),
            geolocation_state=("geolocation_state", "first"),
        )
    )

    customers_df = pd.read_csv(
        sample_dir / "olist_customers_dataset.csv", dtype=zip_dtype
    ).drop_duplicates(subset=["customer_id"])
    sellers_df = pd.read_csv(
        sample_dir / "olist_sellers_dataset.csv", dtype=zip_dtype
    ).drop_duplicates(subset=["seller_id"])
    products_df = pd.read_csv(sample_dir / "olist_products_dataset.csv").drop_duplicates(
        subset=["product_id"]
    )
    orders_df = pd.read_csv(sample_dir / "olist_orders_dataset.csv").drop_duplicates(
        subset=["order_id"]
    )
    items_df = pd.read_csv(sample_dir / "olist_order_items_dataset.csv").drop_duplicates(
        subset=["order_id", "order_item_id"]
    )
    payments_df = pd.read_csv(sample_dir / "olist_order_payments_dataset.csv").drop_duplicates(
        subset=["order_id", "payment_sequential"]
    )
    reviews_df = pd.read_csv(sample_dir / "olist_order_reviews_dataset.csv").drop_duplicates(
        subset=["review_id", "order_id"]
    )

    tables = {
        "category_translation": trans_df,
        "dim_geolocation": geo_agg,
        "customers": customers_df,
        "sellers": sellers_df,
        "products": products_df,
        "orders": orders_df,
        "order_items": items_df,
        "order_payments": payments_df,
        "order_reviews": reviews_df,
    }

    row_counts: dict[str, int] = {}
    with sqlite3.connect(db_path) as conn:
        conn.executescript(OLIST_DDL)
        for table_name, df in tables.items():
            df.to_sql(table_name, conn, if_exists="append", index=False)
            row_counts[table_name] = len(df)
        conn.executescript(OLIST_INDEXES)
        conn.commit()
    return row_counts


def inspect_sqlite_summary(db_path: Path) -> dict[str, int]:
    """Return table -> row count summary for a SQLite database."""
    summary: dict[str, int] = {}
    with sqlite3.connect(db_path) as conn:
        tables = [
            row[0]
            for row in conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
            ).fetchall()
        ]
        for tbl in tables:
            cnt = conn.execute(f'SELECT COUNT(*) FROM "{tbl}"').fetchone()[0]
            summary[tbl] = int(cnt)
    return summary


if __name__ == "__main__":
    chinook_path = download_chinook(DATABASES_DIR / "chinook.db")
    olist_sample_dir = (
        SERVER_ROOT.parent.parent / "02_olist_marketplace_sla_analytics" / "server" / "data" / "sample"
    )
    olist_path = DATABASES_DIR / "olist_demo.db"
    if olist_sample_dir.exists():
        build_olist_demo(olist_sample_dir, olist_path)
    print("Chinook DB:", chinook_path, inspect_sqlite_summary(chinook_path))
    print("Olist Demo DB:", olist_path, inspect_sqlite_summary(olist_path))
