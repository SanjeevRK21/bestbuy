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


async def _execute_tool(name: str, args: dict, query: str, country: str) -> dict:
    from scrapers.prices import get_all_prices
    from scrapers.reddit import search_reddit
    from database import get_price_history as _db_history

    loop = asyncio.get_event_loop()

    if name == "search_prices":
        prices = await get_all_prices(args.get("query", query), args.get("country", country))
        return {
            "count": len(prices),
            "prices": [
                {"source": p["source"], "title": p["title"][:80], "price": p["price"], "price_raw": p["price_raw"]}
                for p in prices[:10]
            ],
        }
    if name == "get_reddit_posts":
        reddit = await loop.run_in_executor(None, search_reddit, args.get("query", query))
        posts = reddit.get("posts", [])
        return {
            "count": len(posts),
            "posts": [
                {"title": p["title"], "sentiment": p.get("sentiment", "neutral"), "text": (p.get("text") or "")[:200]}
                for p in posts[:8]
            ],
        }
    if name == "get_price_history":
        history = _db_history(args.get("query", query), args.get("country", country))
        return {"count": len(history), "records": history[:20]}
    return {}


async def run_research_agent(query: str, country: str = "us") -> dict:
    from scrapers.gemini_client import get_client, create_chat_with_fallback
    from google.genai import types

    client = get_client()
    if not client:
        return {}

    try:
        tools = [types.Tool(function_declarations=[
            types.FunctionDeclaration(
                name="search_prices",
                description="Search current product prices from multiple retailers",
                parameters=types.Schema(
                    type=types.Type.OBJECT,
                    properties={
                        "query": types.Schema(type=types.Type.STRING),
                        "country": types.Schema(type=types.Type.STRING, description="Country code: us, in, uk, au, ca"),
                    },
                    required=["query"],
                ),
            ),
            types.FunctionDeclaration(
                name="get_reddit_posts",
                description="Get Reddit community discussions and sentiment about a product",
                parameters=types.Schema(
                    type=types.Type.OBJECT,
                    properties={
                        "query": types.Schema(type=types.Type.STRING),
                    },
                    required=["query"],
                ),
            ),
            types.FunctionDeclaration(
                name="get_price_history",
                description="Get historical price data to understand if current prices are good deals",
                parameters=types.Schema(
                    type=types.Type.OBJECT,
                    properties={
                        "query": types.Schema(type=types.Type.STRING),
                        "country": types.Schema(type=types.Type.STRING),
                    },
                    required=["query"],
                ),
            ),
        ])]

        config = types.GenerateContentConfig(
            system_instruction=_SYSTEM.format(
                today=date.today().strftime("%B %d, %Y"),
                query=query,
                country=country.upper(),
            ),
            tools=tools,
        )

        loop = asyncio.get_event_loop()
        chat, model_used = await loop.run_in_executor(
            None, lambda: create_chat_with_fallback(client, config=config)
        )

        research_steps: list[str] = []
        response = await loop.run_in_executor(
            None, lambda: chat.send_message(f"Research and give a buy verdict for: {query}")
        )

        for _ in range(MAX_TOOL_ROUNDS):
            fc_parts = [
                part.function_call
                for part in response.candidates[0].content.parts
                if part.function_call and part.function_call.name
            ]
            if not fc_parts:
                break

            tool_response_parts = []
            for fc in fc_parts:
                name = fc.name
                args = dict(fc.args) if fc.args else {}
                result = await _execute_tool(name, args, query, country)
                research_steps.append(f"{name}({args.get('query', query)}) → {result.get('count', len(result))} items")
                tool_response_parts.append(
                    types.Part(
                        function_response=types.FunctionResponse(
                            name=name,
                            response={"result": json.dumps(result, default=str)},
                        )
                    )
                )

            parts_snapshot = tool_response_parts
            response = await loop.run_in_executor(
                None, lambda: chat.send_message(parts_snapshot)
            )

        text = (response.text or "").strip()
        if "```" in text:
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]

        result = json.loads(text.strip())
        result["research_steps"] = research_steps
        result["powered_by"] = model_used
        return result

    except Exception as e:
        logger.error(f"Gemini agent error: {e}")
        return {}
