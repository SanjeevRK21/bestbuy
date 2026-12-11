import os
import asyncio
import logging

logger = logging.getLogger(__name__)


async def get_alert_reasoning(
    query: str,
    country: str,
    target_price: float,
    current_price: float,
    source: str,
    price_history: list[dict],
) -> str:
    from scrapers.gemini_client import get_client, generate_with_fallback

    client = get_client()
    if not client:
        return ""

    try:
        history_line = ""
        if price_history:
            prices = [h["price"] for h in price_history if h.get("price")]
            if prices:
                avg = sum(prices) / len(prices)
                history_line = (
                    f"\n30-day history: avg ${avg:.2f}, high ${max(prices):.2f}, "
                    f"low ${min(prices):.2f} ({len(prices)} data points)"
                )

        savings_pct = ((target_price - current_price) / target_price) * 100 if target_price else 0

        prompt = f"""A shopper set a price alert for "{query}" at target ${target_price:.2f}.
The price at {source} has dropped to ${current_price:.2f} — {savings_pct:.0f}% below their target.{history_line}

Write 2-3 sentences: how significant are the savings, does history suggest prices may drop further, and give a clear buy/wait recommendation.
Plain text only, no markdown."""

        loop = asyncio.get_event_loop()
        response = await loop.run_in_executor(
            None, lambda: generate_with_fallback(client, prompt)
        )
        return (response.text or "").strip()

    except Exception as e:
        logger.error(f"Gemini alert reasoning error: {e}")
        return ""
