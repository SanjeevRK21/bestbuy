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


def _search_via_serpapi(query: str, key: str) -> list[dict]:
    url = "https://serpapi.com/search"
    params = {
        "engine": "google",
        "q": f"site:reddit.com {query} review",
        "api_key": key,
        "num": 15,
    }
    with httpx.Client(timeout=15) as client:
        r = client.get(url, params=params)
        r.raise_for_status()
        data = r.json()
    posts = []
    for item in data.get("organic_results", []):
        title = item.get("title", "")
        link = item.get("link", "")
        snippet = item.get("snippet", "")
        # Extract subreddit from URL
        subreddit = "reddit"
        if "/r/" in link:
            parts = link.split("/r/")
            subreddit = parts[1].split("/")[0] if len(parts) > 1 else "reddit"
        sentiment = _score_sentiment(title + " " + snippet)
        posts.append({
            "id": link,
            "title": title,
            "subreddit": subreddit,
            "score": 0,
            "num_comments": 0,
            "url": link,
            "created": "",
            "text": snippet,
            "sentiment": sentiment,
            "top_comments": [],
        })
    return posts


def _search_via_google_scrape(query: str) -> list[dict]:
    url = "https://www.google.com/search"
    params = {"q": f"site:reddit.com {query} review", "hl": "en", "gl": "us", "num": 15}
    with httpx.Client(timeout=15, follow_redirects=True) as client:
        r = client.get(url, params=params, headers=_headers())
        if r.status_code != 200:
            return []
    soup = BeautifulSoup(r.text, "lxml")
    posts = []
    for result in soup.select("div.g, div[data-sokoban-container]")[:15]:
        title_el = result.select_one("h3")
        link_el = result.select_one("a[href]")
        snippet_el = result.select_one("div.VwiC3b, span.aCOpRe, div[data-sncf]")

        if not title_el or not link_el:
            continue
        title = title_el.get_text(strip=True)
        link = link_el["href"]
        if link.startswith("/url?"):
            import urllib.parse
            qs = urllib.parse.parse_qs(urllib.parse.urlparse(link).query)
            link = qs.get("q", [link])[0]
        snippet = snippet_el.get_text(strip=True) if snippet_el else ""

        if "reddit.com" not in link:
            continue

        subreddit = "reddit"
        if "/r/" in link:
            parts = link.split("/r/")
            subreddit = parts[1].split("/")[0] if len(parts) > 1 else "reddit"

        sentiment = _score_sentiment(title + " " + snippet)
        posts.append({
            "id": link,
            "title": title,
            "subreddit": subreddit,
            "score": 0,
            "num_comments": 0,
            "url": link,
            "created": "",
            "text": snippet,
            "sentiment": sentiment,
            "top_comments": [],
        })
    return posts


def search_reddit(query: str, limit: int = 15) -> dict:
    serpapi_key = os.getenv("SERPAPI_KEY", "").strip()
    try:
        if serpapi_key:
            posts = _search_via_serpapi(query, serpapi_key)
        else:
            posts = _search_via_google_scrape(query)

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
