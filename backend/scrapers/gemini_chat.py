import os
import asyncio
import logging

logger = logging.getLogger(__name__)


async def chat_about_product(
    query: str,
    country: str,
    messages: list[dict],
    product_context: dict,
) -> str:
    from scrapers.gemini_client import get_client, create_chat_with_fallback
    from google.genai import types

    client = get_client()
    if not client:
        return "Gemini API key not configured."
    if not messages:
        return "No message provided."

    try:
        verdict = product_context.get("verdict") or {}
        verdict_line = ""
        if verdict.get("rating"):
            verdict_line = f"\nExisting AI verdict: {verdict['rating']} — {verdict.get('verdict', '')}"

        system = f"""You are a helpful shopping assistant for ShopNex.
The user is viewing: {product_context.get('title', query)}
Price: {product_context.get('price_raw', 'unknown')} from {product_context.get('source', 'unknown')}
Country: {country.upper()}{verdict_line}

Help the user make a smart purchase decision. Be concise (under 120 words).
If asked about alternatives or specs, answer from your knowledge.
Never make up prices — say "check retailer" if unsure."""

        config = types.GenerateContentConfig(system_instruction=system)

        history = [
            types.Content(
                role="user" if msg["role"] == "user" else "model",
                parts=[types.Part(text=msg["content"])],
            )
            for msg in messages[:-1]
        ]

        loop = asyncio.get_event_loop()
        chat, _ = await loop.run_in_executor(
            None, lambda: create_chat_with_fallback(client, config=config, history=history)
        )

        last_content = messages[-1]["content"]
        response = await loop.run_in_executor(None, lambda: chat.send_message(last_content))
        return (response.text or "").strip()

    except Exception as e:
        logger.error(f"Gemini chat error: {e}")
        return "Sorry, I couldn't process that. Please try again."
