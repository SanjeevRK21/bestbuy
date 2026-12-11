import os
import json
import asyncio
import logging
from datetime import date

logger = logging.getLogger(__name__)

MAX_TOOL_ROUNDS = 5

_SYSTEM = """You are ShopNex's AI shopping research agent. Today is {today}.
Research "{query}" (country: {country}) and produce a comprehensive buy verdict.

Use tools strategically:
1. Call search_prices to get current market prices
2. Call get_reddit_posts for community sentiment
3. Optionally call get_price_history to understand pricing trends

After gathering data, return ONLY valid JSON (no markdown):
{{
  "verdict": "2-3 sentence overall assessment",
  "rating": "Good Buy" | "Worth Considering" | "Skip It",
  "pros": ["pro1", "pro2", "pro3"],
  "cons": ["con1", "con2"],
  "competitors": [{{"name": "...", "reason": "..."}}],
  "best_for": "who this is best for",
  "price_insight": "commentary on current pricing vs fair value"
}}"""

_TOOL_DECLARATIONS = [
    {
        "name": "search_prices",
        "description": "Search current product prices from multiple retailers (eBay, Google Shopping, Best Buy)",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Product search query"},
                "country": {"type": "string", "description": "Country code: us, in, uk, au, ca"},
            },
            "required": ["query"],
        },
    },
    {
        "name": "get_reddit_posts",
        "description": "Get Reddit community discussions, reviews and sentiment about a product",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Product to look up on Reddit"},
            },
            "required": ["query"],
        },
    },
    {
        "name": "get_price_history",
        "description": "Get historical price data to understand if current prices are good deals",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {"type": "string"},
                "country": {"type": "string"},
            },
            "required": ["query"],
        },
    },
]


async def _execute_tool(name: str, args: dict, query: str, country: str) -> dict:
    from scrapers.prices import get_all_prices
    from scrapers.reddit import search_reddit
    from database import get_price_history as _db_history

    loop = asyncio.get_event_loop()

    if name == "search_prices":
        q = args.get("query", query)
        c = args.get("country", country)
        prices = await get_all_prices(q, c)
        return {
            "count": len(prices),
            "prices": [
                {"source": p["source"], "title": p["title"][:80], "price": p["price"], "price_raw": p["price_raw"]}
                for p in prices[:10]
            ],
        }

    if name == "get_reddit_posts":
        q = args.get("query", query)
        reddit = await loop.run_in_executor(None, search_reddit, q)
        posts = reddit.get("posts", [])
        return {
            "count": len(posts),
            "posts": [
                {"title": p["title"], "sentiment": p.get("sentiment", "neutral"), "text": (p.get("text") or "")[:200]}
                for p in posts[:8]
            ],
        }

    if name == "get_price_history":
        q = args.get("query", query)
        c = args.get("country", country)
        history = _db_history(q, c)
        return {"count": len(history), "records": history[:20]}

    return {}


async def run_research_agent(query: str, country: str = "us") -> dict:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return {}

    try:
        import google.generativeai as genai
        from google.generativeai.types import FunctionDeclaration, Tool

        genai.configure(api_key=api_key)

        tools = [Tool(function_declarations=[FunctionDeclaration(**d) for d in _TOOL_DECLARATIONS])]
        model = genai.GenerativeModel(
            model_name="gemini-2.0-flash",
            tools=tools,
            system_instruction=_SYSTEM.format(
                today=date.today().strftime("%B %d, %Y"),
                query=query,
                country=country.upper(),
            ),
        )

        loop = asyncio.get_event_loop()
        chat = model.start_chat()
        research_steps: list[str] = []

        response = await loop.run_in_executor(
            None, lambda: chat.send_message(f"Research and give a buy verdict for: {query}")
        )

        for _ in range(MAX_TOOL_ROUNDS):
            fc_list = [
                part.function_call
                for part in response.candidates[0].content.parts
                if hasattr(part, "function_call") and part.function_call.name
            ]
            if not fc_list:
                break

            response_parts = []
            for fc in fc_list:
                name = fc.name
                args = dict(fc.args)
                result = await _execute_tool(name, args, query, country)
                research_steps.append(f"{name}({args.get('query', query)}) → {result.get('count', len(result))} items")
                response_parts.append(
                    genai.protos.Part(
                        function_response=genai.protos.FunctionResponse(
                            name=name,
                            response={"result": json.dumps(result, default=str)},
                        )
                    )
                )

            parts_snapshot = response_parts
            response = await loop.run_in_executor(
                None,
                lambda: chat.send_message(genai.protos.Content(parts=parts_snapshot)),
            )

        # Collect final text
        text = "".join(
            part.text for part in response.candidates[0].content.parts if hasattr(part, "text") and part.text
        ).strip()

        if "```" in text:
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]

        result = json.loads(text.strip())
        result["research_steps"] = research_steps
        result["powered_by"] = "gemini-2.0-flash"
        return result

    except Exception as e:
        logger.error(f"Gemini agent error: {e}")
        return {}
