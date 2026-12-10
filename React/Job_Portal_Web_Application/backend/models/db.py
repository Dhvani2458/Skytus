import pymysql
import pymysql.cursors
from contextlib import contextmanager
from datetime import date, datetime
from decimal import Decimal
from config import Config

def get_db_connection():
    """Establish and return a connection to MySQL database."""
    return pymysql.connect(
        host=Config.DB_HOST,
        port=Config.DB_PORT,
        user=Config.DB_USER,
        password=Config.DB_PASSWORD,
        database=Config.DB_NAME,
        charset='utf8mb4',
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=False
    )

def serialize_row(row):
    """Serialize Decimals, Dates, and Datetimes for JSON compatibility."""
    if not row:
        return row
    result = dict(row)
    for key, val in result.items():
        if isinstance(val, Decimal):
            result[key] = float(val)
        elif isinstance(val, (datetime, date)):
            result[key] = val.isoformat()
    return result

@contextmanager
def db_cursor(commit=False):
    """Context manager for database cursor with automatic rollback/commit and connection cleanup."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            yield cursor
        if commit:
            conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

def query_one(sql, params=None):
    """Execute a query and fetch one serialized record."""
    with db_cursor() as cursor:
        cursor.execute(sql, params or ())
        row = cursor.fetchone()
        return serialize_row(row)

def query_all(sql, params=None):
    """Execute a query and fetch all serialized records."""
    with db_cursor() as cursor:
        cursor.execute(sql, params or ())
        rows = cursor.fetchall()
        return [serialize_row(r) for r in rows]

def execute_write(sql, params=None):
    """Execute an INSERT, UPDATE, or DELETE query and return lastrowid and rowcount."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(sql, params or ())
            last_id = cursor.lastrowid
            affected = cursor.rowcount
        conn.commit()
        return {"last_id": last_id, "rowcount": affected}
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
