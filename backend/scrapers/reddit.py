import httpx
import os
from bs4 import BeautifulSoup
from fake_useragent import UserAgent

ua = UserAgent()


def _headers():
    return {
        "User-Agent": ua.random,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
    }


def _score_sentiment(text: str) -> str:
    text_lower = text.lower()
    positive = ["great", "excellent", "love", "good", "best", "recommend", "amazing",
                 "fantastic", "worth", "satisfied", "happy", "quality", "perfect", "awesome"]
    negative = ["bad", "terrible", "awful", "worst", "hate", "avoid", "broken", "cheap",
                 "disappointed", "poor", "waste", "refund", "defective", "fail"]
    pos = sum(1 for w in positive if w in text_lower)
    neg = sum(1 for w in negative if w in text_lower)
    if pos > neg:
        return "positive"
    elif neg > pos:
        return "negative"
    return "neutral"


def _make_post(title, link, snippet):
    subreddit = "reddit"
    if "/r/" in link:
        parts = link.split("/r/")
        subreddit = parts[1].split("/")[0] if len(parts) > 1 else "reddit"
    return {
        "id": link,
        "title": title,
        "subreddit": subreddit,
        "score": 0,
        "num_comments": 0,
        "url": link,
        "created": "",
        "text": snippet,
        "sentiment": _score_sentiment(title + " " + snippet),
        "top_comments": [],
    }


def _search_via_serper(query: str, key: str) -> list[dict]:
    search_q = f'site:reddit.com {query}'
    url = "https://google.serper.dev/search"
    headers = {"X-API-KEY": key, "Content-Type": "application/json"}
    with httpx.Client(timeout=15) as client:
        r = client.post(url, json={"q": search_q, "num": 15}, headers=headers)
        if r.status_code != 200:
            return []
        data = r.json()
    posts = []
    for item in data.get("organic", []):
        link = item.get("link", "")
        if "reddit.com" not in link:
            continue
        posts.append(_make_post(item.get("title", ""), link, item.get("snippet", "")))
    return posts


def _search_via_serpapi(query: str, key: str) -> list[dict]:
    search_q = f'site:reddit.com {query}'
    url = "https://serpapi.com/search"
    params = {"engine": "google", "q": search_q, "api_key": key, "num": 15}
    with httpx.Client(timeout=15) as client:
        r = client.get(url, params=params)
        r.raise_for_status()
        data = r.json()
    posts = []
    for item in data.get("organic_results", []):
        link = item.get("link", "")
        if "reddit.com" not in link:
            continue
        posts.append(_make_post(item.get("title", ""), link, item.get("snippet", "")))
    return posts


def _search_via_google_scrape(query: str) -> list[dict]:
    search_q = f'site:reddit.com {query}'
    url = "https://www.google.com/search"
    params = {"q": search_q, "hl": "en", "gl": "us", "num": 15}
    with httpx.Client(timeout=15, follow_redirects=True) as client:
        r = client.get(url, params=params, headers=_headers())
        if r.status_code != 200:
            return []
    soup = BeautifulSoup(r.text, "lxml")
    posts = []
    for result in soup.select("div.g, div[data-sokoban-container]")[:15]:
        title_el = result.select_one("h3")
        link_el = result.select_one("a[href]")
        snippet_el = result.select_one("div.VwiC3b, span.aCOpRe")
        if not title_el or not link_el:
            continue
        link = link_el["href"]
        if link.startswith("/url?"):
            import urllib.parse
            qs = urllib.parse.parse_qs(urllib.parse.urlparse(link).query)
            link = qs.get("q", [link])[0]
        if "reddit.com" not in link:
            continue
        posts.append(_make_post(
            title_el.get_text(strip=True),
            link,
            snippet_el.get_text(strip=True) if snippet_el else ""
        ))
    return posts


def _search_via_reddit_json(query: str, limit: int = 15) -> list[dict]:
    """Hit Reddit's own free search JSON API — no keys needed, always fresh."""
    url = "https://www.reddit.com/search.json"
    params = {"q": query, "sort": "relevance", "t": "year", "limit": limit, "type": "link"}
    headers = {"User-Agent": "ShopNex/1.0 shopping-research-bot"}
    with httpx.Client(timeout=15) as client:
        r = client.get(url, params=params, headers=headers)
        if r.status_code != 200:
            return []
        data = r.json()
    posts = []
    for child in data.get("data", {}).get("children", []):
        d = child.get("data", {})
        title = d.get("title", "")
        if not title:
            continue
        permalink = d.get("permalink", "")
        link = f"https://www.reddit.com{permalink}" if permalink else d.get("url", "")
        snippet = d.get("selftext", "")[:300]
        post = _make_post(title, link, snippet)
        post["score"] = d.get("score", 0)
        post["num_comments"] = d.get("num_comments", 0)
        post["subreddit"] = d.get("subreddit", "reddit")
        posts.append(post)
    return posts


def _broaden_query(query: str) -> str:
    """Return a slightly broader query to cast a wider Reddit net."""
    words = query.strip().split()
    # Add "review" if not already present
    if "review" not in query.lower() and len(words) <= 4:
        return query + " review"
    return " ".join(words[:3])  # trim overly long queries


def search_reddit(query: str, limit: int = 15) -> dict:
    serper_key = os.getenv("SERPER_API_KEY", "").strip()
    serpapi_key = os.getenv("SERPAPI_KEY", "").strip()
    try:
        # Primary: Google-indexed Reddit via Serper/SerpAPI
        posts = []
        if serper_key:
            posts = _search_via_serper(query, serper_key)
        elif serpapi_key:
            posts = _search_via_serpapi(query, serpapi_key)
        else:
            posts = _search_via_google_scrape(query)

        # Fallback 1: Reddit's own JSON API (always fresh, no quota)
        if len(posts) < 3:
            posts = _search_via_reddit_json(query, limit)

        # Fallback 2: broaden the query if still empty
        if len(posts) < 3:
            posts = _search_via_reddit_json(_broaden_query(query), limit)

        posts = posts[:limit]
        sentiments = [p["sentiment"] for p in posts]
        overall = max(set(sentiments), key=sentiments.count) if sentiments else "neutral"

        return {
            "posts": posts,
            "summary": {
                "total": len(posts),
                "overall_sentiment": overall,
                "positive": sentiments.count("positive"),
                "negative": sentiments.count("negative"),
                "neutral": sentiments.count("neutral"),
            },
        }
    except Exception as e:
        return {
            "posts": [],
            "summary": {"total": 0, "overall_sentiment": "unknown", "error": str(e)},
        }
