import httpx
import asyncio
import os
import re
import logging
from bs4 import BeautifulSoup

logger = logging.getLogger(__name__)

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


# ── Serper.dev Google Shopping (2500 free searches, no monthly limit) ────────

async def _serper_shopping(query: str, key: str, country: str = "us") -> list[dict]:
    url = "https://google.serper.dev/shopping"
    headers = {"X-API-KEY": key, "Content-Type": "application/json"}
    payload = {"q": query, "gl": country, "num": 20}
    async with httpx.AsyncClient(timeout=15) as client:
        try:
            r = await client.post(url, json=payload, headers=headers)
            data = r.json()
            if r.status_code != 200:
                logger.error(f"Serper error {r.status_code}: {data}")
                return []
            results = []
            for item in data.get("shopping", [])[:12]:
                price_raw = item.get("price", "")
                price = _parse_price(price_raw) if price_raw else None
                results.append({
                    "source": item.get("source", "Unknown"),
                    "title": item.get("title", query),
                    "price": price,
                    "price_raw": price_raw,
                    "link": item.get("link", ""),
                    "thumbnail": item.get("imageUrl", ""),
                    "rating": item.get("rating"),
                    "reviews": item.get("ratingCount"),
                })
            return results
        except Exception as e:
            logger.error(f"Serper error: {e}")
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
            data = r.json()
            if r.status_code != 200:
                logger.error(f"SerpAPI error {r.status_code}: {data.get('error', data)}")
                return []
            if "error" in data:
                logger.error(f"SerpAPI error: {data['error']}")
                return []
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


# ── Best Buy API (free, US only) ─────────────────────────────────────────────

async def _bestbuy_api(query: str) -> list[dict]:
    key = os.getenv("BESTBUY_API_KEY", "").strip()
    if not key:
        return []
    url = "https://api.bestbuy.com/v1/products"
    params = {
        "apiKey": key,
        "q": query,
        "pageSize": 10,
        "format": "json",
        "show": "sku,name,salePrice,regularPrice,image,url,customerReviewAverage,customerReviewCount,inStoreAvailability,onlineAvailability",
    }
    async with httpx.AsyncClient(timeout=15) as client:
        try:
            r = await client.get(url, params=params)
            data = r.json()
            if r.status_code != 200:
                logger.error(f"Best Buy API error {r.status_code}: {data}")
                return []
            results = []
            for item in data.get("products", []):
                price = item.get("salePrice") or item.get("regularPrice")
                if not price:
                    continue
                results.append({
                    "source": "Best Buy",
                    "title": item.get("name", query),
                    "price": float(price),
                    "price_raw": f"${float(price):.2f}",
                    "link": item.get("url", ""),
                    "thumbnail": item.get("image", ""),
                    "rating": item.get("customerReviewAverage"),
                    "reviews": item.get("customerReviewCount"),
                })
            return results
        except Exception as e:
            logger.error(f"Best Buy API error: {e}")
            return []


# ── Main entry point ─────────────────────────────────────────────────────────

async def get_all_prices(query: str, country: str = "us") -> list[dict]:
    serper_key = os.getenv("SERPER_API_KEY", "").strip()
    serpapi_key = os.getenv("SERPAPI_KEY", "").strip()

    if serper_key:
        google_task = _serper_shopping(query, serper_key, country)
    elif serpapi_key:
        google_task = _serpapi_shopping(query, serpapi_key, country)
    else:
        google_task = _google_shopping_scrape(query)

    ebay_task = _ebay_api(query)
    bestbuy_task = _bestbuy_api(query)

    google_results, ebay_results, bestbuy_results = await asyncio.gather(
        google_task, ebay_task, bestbuy_task
    )

    all_results = google_results + ebay_results + bestbuy_results
    all_results = _filter_relevant(query, all_results)
    all_results.sort(key=lambda x: (x["price"] is None, x["price"] or 0))
    return all_results


def _filter_relevant(query: str, results: list[dict]) -> list[dict]:
    """
    Drop results whose title shares no significant keyword with the query.
    Keeps results when the query is very short (1 word) to avoid over-filtering.
    """
    # Words to ignore when checking relevance
    stopwords = {"the", "a", "an", "for", "with", "and", "or", "in", "of", "to", "best", "cheap", "good"}
    keywords = [w for w in re.sub(r"[^a-z0-9 ]", "", query.lower()).split() if w not in stopwords]

    # If query is too short/generic, don't filter
    if len(keywords) <= 1:
        return results

    filtered = []
    for item in results:
        title = (item.get("title") or "").lower()
        # Keep if any keyword appears in the title
        if any(kw in title for kw in keywords):
            filtered.append(item)

    # Fall back to unfiltered if we removed everything (better than empty page)
    return filtered if filtered else results
