import httpx
import asyncio
import os
import re
from bs4 import BeautifulSoup

def _parse_price(text: str) -> float | None:
    text = text.replace(",", "").strip()
    m = re.search(r"[\d]+\.?\d{0,2}", text)
    return float(m.group()) if m else None


# ── eBay Finding API (free, 5000 calls/day) ──────────────────────────────────

async def _ebay_api(query: str) -> list[dict]:
    app_id = os.getenv("EBAY_APP_ID", "").strip()
    if not app_id:
        return []
    url = "https://svcs.ebay.com/services/search/FindingService/v1"
    params = {
        "OPERATION-NAME": "findItemsByKeywords",
        "SERVICE-VERSION": "1.0.0",
        "SECURITY-APPNAME": app_id,
        "RESPONSE-DATA-FORMAT": "JSON",
        "keywords": query,
        "paginationInput.entriesPerPage": "12",
        "itemFilter(0).name": "ListingType",
        "itemFilter(0).value": "FixedPrice",
        "sortOrder": "PricePlusShipping",
    }
    async with httpx.AsyncClient(timeout=15) as client:
        try:
            r = await client.get(url, params=params)
            r.raise_for_status()
            data = r.json()
            items = (
                data.get("findItemsByKeywordsResponse", [{}])[0]
                .get("searchResult", [{}])[0]
                .get("item", [])
            )
            results = []
            for item in items:
                title = item.get("title", [""])[0]
                price_val = item.get("sellingStatus", [{}])[0].get("currentPrice", [{}])[0].get("__value__", "")
                link = item.get("viewItemURL", [""])[0]
                thumbnail = item.get("galleryURL", [""])[0]
                price = float(price_val) if price_val else None
                price_raw = f"${price:.2f}" if price else ""
                results.append({
                    "source": "eBay",
                    "title": title,
                    "price": price,
                    "price_raw": price_raw,
                    "link": link,
                    "thumbnail": thumbnail,
                    "rating": None,
                    "reviews": None,
                })
            return results
        except Exception:
            return []


# ── SerpAPI Google Shopping ──────────────────────────────────────────────────

async def _serpapi_shopping(query: str, key: str, country: str = "us") -> list[dict]:
    url = "https://serpapi.com/search"
    params = {
        "engine": "google_shopping",
        "q": query,
        "api_key": key,
        "num": 20,
        "gl": country,
        "hl": "en",
    }
    async with httpx.AsyncClient(timeout=15) as client:
        try:
            r = await client.get(url, params=params)
            r.raise_for_status()
            data = r.json()
            results = []
            for item in data.get("shopping_results", [])[:12]:
                price_raw = item.get("price", "")
                price = _parse_price(price_raw) if price_raw else None
                # SerpAPI uses 'link' or 'product_link' depending on the result
                link = item.get("link") or item.get("product_link", "")
                results.append({
                    "source": item.get("source", "Unknown"),
                    "title": item.get("title", query),
                    "price": price,
                    "price_raw": price_raw,
                    "link": link,
                    "thumbnail": item.get("thumbnail", ""),
                    "rating": item.get("rating"),
                    "reviews": item.get("reviews"),
                })
            return results
        except Exception:
            return []


# ── Fallback: Google Shopping HTML scrape ────────────────────────────────────

async def _google_shopping_scrape(query: str) -> list[dict]:
    url = "https://www.google.com/search"
    params = {"q": query, "tbm": "shop", "hl": "en", "gl": "us"}
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
    }
    async with httpx.AsyncClient(timeout=15, follow_redirects=True) as client:
        try:
            r = await client.get(url, params=params, headers=headers)
            if r.status_code != 200:
                return []
            soup = BeautifulSoup(r.text, "lxml")
            results = []
            for item in soup.select(".sh-dgr__grid-result, .KZmu8e")[:12]:
                title_el = item.select_one("h3, .tAxDx, .sh-np__click-target")
                price_el = item.select_one(".a8Pemb, .kHxwFf, .XrAfOe")
                source_el = item.select_one(".aULzUe, .E5ocAb, .shntl")
                link_el = item.select_one("a[href]")
                img_el = item.select_one("img")

                title = title_el.get_text(strip=True) if title_el else query
                price_raw = price_el.get_text(strip=True) if price_el else ""
                source = source_el.get_text(strip=True) if source_el else "Google Shopping"
                link = link_el["href"] if link_el else ""
                if link.startswith("/"):
                    link = "https://www.google.com" + link
                thumbnail = img_el.get("src", "") if img_el else ""
                price = _parse_price(price_raw) if price_raw else None

                if title and price_raw:
                    results.append({
                        "source": source,
                        "title": title,
                        "price": price,
                        "price_raw": price_raw,
                        "link": link,
                        "thumbnail": thumbnail,
                        "rating": None,
                        "reviews": None,
                    })
            return results
        except Exception:
            return []


# ── Relevance filter ─────────────────────────────────────────────────────────

# Common words to ignore when matching (accessories, cases, etc.)
_NOISE_WORDS = {
    "case", "cover", "screen", "protector", "charger", "cable", "adapter",
    "holder", "stand", "mount", "skin", "bumper", "wallet", "pouch", "bag",
    "strap", "replacement", "compatible", "for", "accessory", "accessories",
    "tempered", "glass", "film", "wrap", "sleeve",
}

def _is_relevant(title: str, query: str) -> bool:
    title_lower = title.lower()
    query_words = [w for w in re.split(r"\s+", query.lower()) if len(w) > 1]

    # Filter out noise/accessory items unless the query itself asks for them
    query_has_noise = any(w in _NOISE_WORDS for w in query_words)
    if not query_has_noise:
        title_words = set(re.split(r"\W+", title_lower))
        if title_words & _NOISE_WORDS and not any(w in title_lower for w in query_words):
            return False

    # Require at least half the query words to appear in the title
    matches = sum(1 for w in query_words if w in title_lower)
    threshold = max(1, len(query_words) // 2)
    return matches >= threshold


# ── Main entry point ─────────────────────────────────────────────────────────

async def get_all_prices(query: str, country: str = "us") -> list[dict]:
    serpapi_key = os.getenv("SERPAPI_KEY", "").strip()

    if serpapi_key:
        google_task = _serpapi_shopping(query, serpapi_key, country)
    else:
        google_task = _google_shopping_scrape(query)

    ebay_task = _ebay_api(query)

    google_results, ebay_results = await asyncio.gather(google_task, ebay_task)

    all_results = google_results + ebay_results

    # Keep only results that are actually about the searched product
    all_results = [r for r in all_results if _is_relevant(r.get("title", ""), query)]

    all_results.sort(key=lambda x: (x["price"] is None, x["price"] or 0))
    return all_results
