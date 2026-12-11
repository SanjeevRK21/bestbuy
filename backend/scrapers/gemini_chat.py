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
    """
    Multi-turn conversational assistant for a specific product.
    messages: [{role: "user"|"assistant", content: str}]
    product_context: {title, price_raw, source, verdict}
    """
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return "Gemini API key not configured."
    if not messages:
        return "No message provided."

    try:
        import google.generativeai as genai

        genai.configure(api_key=api_key)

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

        model = genai.GenerativeModel(model_name="gemini-2.0-flash", system_instruction=system)

        # Build history (all messages except the last one)
        history = []
        for msg in messages[:-1]:
            history.append({
                "role": "user" if msg["role"] == "user" else "model",
                "parts": [msg["content"]],
            })

        loop = asyncio.get_event_loop()
        chat = model.start_chat(history=history)
        last_content = messages[-1]["content"]

        response = await loop.run_in_executor(None, lambda: chat.send_message(last_content))
        return response.text.strip()

    except Exception as e:
        logger.error(f"Gemini chat error: {e}")
        return "Sorry, I couldn't process that. Please try again."
