import httpx
import time

_cache: dict = {"rates": {}, "fetched_at": 0}
_TTL = 3600  # 1 hour

CURRENCY_FOR_COUNTRY = {
    "us": "USD", "in": "INR", "gb": "GBP", "au": "AUD",
    "ca": "CAD", "de": "EUR", "ae": "AED", "sg": "SGD",
    "fr": "EUR", "jp": "JPY", "cn": "CNY",
}


def get_exchange_rates() -> dict:
    now = time.time()
    if _cache["rates"] and (now - _cache["fetched_at"]) < _TTL:
        return _cache["rates"]
    try:
        r = httpx.get("https://open.er-api.com/v6/latest/USD", timeout=8)
        r.raise_for_status()
        data = r.json()
        _cache["rates"] = data.get("rates", {})
        _cache["fetched_at"] = now
        return _cache["rates"]
    except Exception:
        return _cache["rates"] or {}


def convert_price(price: float, from_currency: str, to_currency: str, rates: dict) -> float:
    if from_currency == to_currency or not rates:
        return price
    # Convert to USD first, then to target
    from_rate = rates.get(from_currency, 1)
    to_rate = rates.get(to_currency, 1)
    return round(price / from_rate * to_rate, 2)


def country_to_currency(country: str) -> str:
    return CURRENCY_FOR_COUNTRY.get(country.lower(), "USD")


CURRENCY_SYMBOLS = {
    "USD": "$", "INR": "₹", "GBP": "£", "AUD": "A$",
    "CAD": "C$", "EUR": "€", "AED": "د.إ", "SGD": "S$",
    "JPY": "¥", "CNY": "¥",
}
