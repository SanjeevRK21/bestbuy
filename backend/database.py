import sqlite3
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "shopping.db")


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_conn() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS price_history (
                id        INTEGER PRIMARY KEY AUTOINCREMENT,
                query     TEXT NOT NULL,
                source    TEXT,
                title     TEXT,
                price     REAL,
                price_raw TEXT,
                link      TEXT,
                thumbnail TEXT,
                country   TEXT,
                timestamp TEXT NOT NULL
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS price_alerts (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                query        TEXT NOT NULL,
                country      TEXT NOT NULL DEFAULT 'us',
                target_price REAL NOT NULL,
                email        TEXT NOT NULL,
                created_at   TEXT NOT NULL,
                triggered_at TEXT
            )
        """)
        conn.execute("CREATE INDEX IF NOT EXISTS idx_history_query ON price_history(query, country, timestamp)")
        conn.commit()


def save_price_results(query: str, country: str, results: list[dict]):
    now = datetime.utcnow().isoformat()
    with get_conn() as conn:
        conn.executemany(
            """INSERT INTO price_history (query, source, title, price, price_raw, link, thumbnail, country, timestamp)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            [
                (query.lower(), r.get("source"), r.get("title"), r.get("price"),
                 r.get("price_raw"), r.get("link"), r.get("thumbnail"), country, now)
                for r in results
            ],
        )
        conn.commit()


def get_price_history(query: str, country: str) -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute(
            """SELECT source, price, price_raw, timestamp
               FROM price_history
               WHERE lower(query) = lower(?) AND country = ?
                 AND timestamp >= datetime('now', '-30 days')
               ORDER BY timestamp ASC""",
            (query, country),
        ).fetchall()
    return [dict(r) for r in rows]


def create_alert(query: str, country: str, target_price: float, email: str) -> dict:
    now = datetime.utcnow().isoformat()
    with get_conn() as conn:
        cur = conn.execute(
            "INSERT INTO price_alerts (query, country, target_price, email, created_at) VALUES (?,?,?,?,?)",
            (query, country, target_price, email, now),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM price_alerts WHERE id=?", (cur.lastrowid,)).fetchone()
    return dict(row)


def list_alerts() -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM price_alerts ORDER BY created_at DESC").fetchall()
    return [dict(r) for r in rows]


def delete_alert(alert_id: int) -> bool:
    with get_conn() as conn:
        cur = conn.execute("DELETE FROM price_alerts WHERE id=?", (alert_id,))
        conn.commit()
    return cur.rowcount > 0


def check_alerts(query: str, country: str, results: list[dict]) -> list[dict]:
    """Return alerts triggered by current results and mark them as triggered."""
    if not results:
        return []
    prices = [r["price"] for r in results if r.get("price")]
    if not prices:
        return []
    lowest = min(prices)

    with get_conn() as conn:
        rows = conn.execute(
            """SELECT * FROM price_alerts
               WHERE lower(query) = lower(?) AND country = ?
                 AND target_price >= ? AND triggered_at IS NULL""",
            (query, country, lowest),
        ).fetchall()
        triggered = [dict(r) for r in rows]
        if triggered:
            ids = [r["id"] for r in triggered]
            now = datetime.utcnow().isoformat()
            conn.execute(
                f"UPDATE price_alerts SET triggered_at=? WHERE id IN ({','.join('?'*len(ids))})",
                [now] + ids,
            )
            conn.commit()
    return triggered
