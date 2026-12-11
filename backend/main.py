from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import asyncio
import os
import httpx

load_dotenv(override=True)

from scrapers.prices import get_all_prices
from scrapers.reddit import search_reddit
from scrapers.llm import get_verdict
from scrapers.currency import get_exchange_rates, convert_price, country_to_currency, CURRENCY_SYMBOLS
from scrapers.email_alert import send_price_alert
from scrapers.gemini_agent import run_research_agent
from scrapers.gemini_chat import chat_about_product
from scrapers.gemini_compare import compare_products
from scrapers.gemini_alert import get_alert_reasoning
from database import init_db, save_price_results, get_price_history, create_alert, list_alerts, delete_alert, check_alerts

init_db()

app = FastAPI(title="Best Shopping API", version="2.0.0")

_cors_origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_methods=["*"],
    allow_headers=["*"],
)


_CURRENCY_SYMBOLS_DETECT = {
    "₹": "INR", "£": "GBP", "€": "EUR", "A$": "AUD",
    "CA$": "CAD", "S$": "SGD", "AED": "AED", "$": "USD",
}

def _detect_currency(price_raw: str) -> str:
    """Detect currency from the price string to avoid double-conversion."""
    for symbol, code in _CURRENCY_SYMBOLS_DETECT.items():
        if symbol in price_raw:
            return code
    return "USD"

def _apply_currency(results: list[dict], country: str) -> list[dict]:
    target_currency = country_to_currency(country)
    if target_currency == "USD":
        return results
    rates = get_exchange_rates()
    if not rates:
        return results
    symbol = CURRENCY_SYMBOLS.get(target_currency, target_currency + " ")
    converted = []
    for r in results:
        item = dict(r)
        price_raw = item.get("price_raw", "")
        source_currency = _detect_currency(price_raw)
        # Skip conversion if price is already in the target currency
        if item.get("price") and source_currency != target_currency:
            new_price = convert_price(item["price"], source_currency, target_currency, rates)
            item["price"] = new_price
            item["price_raw"] = f"{symbol}{new_price:,.2f}"
        converted.append(item)
    return converted


@app.get("/")
def root():
    return {"status": "ok", "message": "Best Shopping API running"}


@app.get("/api/prices")
async def get_prices(q: str = Query(..., min_length=1), country: str = Query("us")):
    if not q.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")
    results = await get_all_prices(q.strip(), country.lower())
    results = _apply_currency(results, country)
    return {"query": q, "count": len(results), "results": results}


@app.get("/api/reddit")
async def get_reddit(q: str = Query(..., min_length=1)):
    if not q.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")
    loop = asyncio.get_event_loop()
    result = await loop.run_in_executor(None, search_reddit, q.strip())
    return {"query": q, **result}


@app.get("/api/search")
async def full_search(q: str = Query(..., min_length=1), country: str = Query("us")):
    if not q.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    prices_task = get_all_prices(q.strip(), country.lower())

    async def _reddit():
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, search_reddit, q.strip())

    prices, reddit = await asyncio.gather(prices_task, _reddit())
    prices = _apply_currency(prices, country)

    # Persist history & check alerts in background (don't block response)
    asyncio.create_task(_persist(q.strip(), country.lower(), prices))

    triggered = check_alerts(q.strip(), country.lower(), prices)

    # Send email for each triggered alert (non-blocking)
    for alert in triggered:
        if alert.get("email"):
            best = prices[0] if prices else {}
            asyncio.create_task(_send_alert_email(alert, q.strip(), country.lower(), best, prices))

    # LLM verdict if Groq key is set
    verdict = {}
    if os.getenv("GROQ_API_KEY"):
        loop = asyncio.get_event_loop()
        verdict = await loop.run_in_executor(None, get_verdict, q.strip(), reddit.get("posts", []))

    return {
        "query": q,
        "prices": prices,
        "reddit": reddit,
        "verdict": verdict,
        "triggered_alerts": triggered,
    }


async def _send_alert_email(alert: dict, query: str, country: str, best: dict, prices: list[dict]):
    history = get_price_history(query, country)
    reasoning = ""
    if os.getenv("GEMINI_API_KEY"):
        reasoning = await get_alert_reasoning(
            query, country,
            alert["target_price"], best.get("price", 0),
            best.get("source", ""), history,
        )
    loop = asyncio.get_event_loop()
    await loop.run_in_executor(
        None, send_price_alert,
        alert["email"], query,
        alert["target_price"], best.get("price", 0),
        best.get("source", ""), best.get("link", ""), reasoning,
    )


async def _persist(query: str, country: str, results: list[dict]):
    loop = asyncio.get_event_loop()
    await loop.run_in_executor(None, save_price_results, query, country, results)


# ── Price History ─────────────────────────────────────────────────────────────

@app.get("/api/history")
def price_history(q: str = Query(..., min_length=1), country: str = Query("us")):
    rows = get_price_history(q.strip(), country.lower())
    # Group by source
    grouped: dict[str, list] = {}
    for r in rows:
        src = r["source"] or "Unknown"
        grouped.setdefault(src, []).append({"price": r["price"], "timestamp": r["timestamp"]})
    return {"query": q, "country": country, "history": grouped}


# ── Price Alerts ──────────────────────────────────────────────────────────────

class AlertCreate(BaseModel):
    query: str
    country: str = "us"
    target_price: float
    email: str


@app.post("/api/alerts")
def create_price_alert(body: AlertCreate):
    alert = create_alert(body.query, body.country, body.target_price, body.email)
    return alert


@app.get("/api/alerts")
def get_alerts():
    return list_alerts()


@app.delete("/api/alerts/{alert_id}")
def remove_alert(alert_id: int):
    deleted = delete_alert(alert_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Alert not found")
    return {"deleted": True}


# ── LLM Verdict ───────────────────────────────────────────────────────────────

class VerdictRequest(BaseModel):
    posts: list[dict]


@app.post("/api/verdict")
async def get_llm_verdict(q: str = Query(..., min_length=1), body: VerdictRequest = None):
    posts = body.posts if body else []
    if not posts:
        loop = asyncio.get_event_loop()
        reddit = await loop.run_in_executor(None, search_reddit, q.strip())
        posts = reddit.get("posts", [])
    loop = asyncio.get_event_loop()
    verdict = await loop.run_in_executor(None, get_verdict, q.strip(), posts)
    return {"query": q, "verdict": verdict}


# ── Groq Debug ───────────────────────────────────────────────────────────────

@app.get("/api/debug/groq")
async def debug_groq():
    key = os.getenv("GROQ_API_KEY", "")
    result = {"key_loaded": bool(key), "key_prefix": key[:8] + "..." if key else "EMPTY"}
    if not key:
        return result
    try:
        from groq import Groq
        client = Groq(api_key=key)
        available = [m.id for m in client.models.list().data]
        result["available_models"] = available
        # pick first chat model
        skip = {"whisper", "guard", "orpheus", "safeguard"}
        chat_models = [m for m in available if not any(s in m for s in skip)]
        if not chat_models:
            result["status"] = "no chat models found"
            return result
        model = chat_models[0]
        result["selected_model"] = model
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": "Say hello in one word."}],
            max_tokens=10,
        )
        result["verdict_test"] = response.choices[0].message.content.strip()
        result["status"] = "ok"
    except Exception as e:
        result["error"] = str(e)
        result["status"] = "failed"
    return result


# ── Search Suggestions ────────────────────────────────────────────────────────

# ── Gemini Agentic Layer ──────────────────────────────────────────────────────

@app.post("/api/gemini/research")
async def gemini_research(q: str = Query(..., min_length=1), country: str = Query("us")):
    if not q.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")
    if not os.getenv("GEMINI_API_KEY"):
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY not configured")
    result = await run_research_agent(q.strip(), country.lower())
    if not result:
        raise HTTPException(status_code=502, detail="Gemini agent returned no result")
    return {"query": q, "country": country, **result}


class ChatRequest(BaseModel):
    query: str
    country: str = "us"
    messages: list[dict]
    product_context: dict = {}


@app.post("/api/gemini/chat")
async def gemini_chat(body: ChatRequest):
    if not body.messages:
        raise HTTPException(status_code=400, detail="messages cannot be empty")
    if not os.getenv("GEMINI_API_KEY"):
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY not configured")
    response = await chat_about_product(
        body.query, body.country, body.messages, body.product_context
    )
    return {"response": response}


@app.get("/api/gemini/compare")
async def gemini_compare(q: str = Query(..., min_length=1), country: str = Query("us")):
    if not q.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")
    if not os.getenv("GEMINI_API_KEY"):
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY not configured")
    result = await compare_products(q.strip(), country.lower())
    if not result:
        raise HTTPException(status_code=502, detail="Gemini compare returned no result")
    return {"query": q, "country": country, **result}


@app.get("/api/suggestions")
async def get_suggestions(q: str = Query(..., min_length=1)):
    if not q.strip():
        return {"suggestions": []}
    async with httpx.AsyncClient(timeout=5) as client:
        try:
            r = await client.get(
                "https://suggestqueries.google.com/complete/search",
                params={"client": "firefox", "q": q.strip(), "ds": "sh"},
                headers={"User-Agent": "Mozilla/5.0"},
            )
            data = r.json()
            suggestions = data[1] if len(data) > 1 else []
            return {"suggestions": suggestions[:8]}
        except Exception:
            return {"suggestions": []}
