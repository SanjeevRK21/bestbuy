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
    """
    Returns 2-3 sentences of AI reasoning about why this alert is (or isn't) a genuinely good deal.
    Plugs into the alert email to give users smarter context.
    """
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return ""

    try:
        import google.generativeai as genai

        genai.configure(api_key=api_key)

        history_line = ""
        if price_history:
            prices = [h["price"] for h in price_history if h.get("price")]
            if prices:
                avg = sum(prices) / len(prices)
                high = max(prices)
                low = min(prices)
                history_line = (
                    f"\n30-day price history: avg ${avg:.2f}, high ${high:.2f}, "
                    f"low ${low:.2f} ({len(prices)} data points)"
                )

        savings_pct = ((target_price - current_price) / target_price) * 100 if target_price else 0

        prompt = f"""A shopper set a price alert for "{query}" at target ${target_price:.2f}.
The price at {source} has dropped to ${current_price:.2f} — {savings_pct:.0f}% below their target.{history_line}

Write 2-3 sentences analyzing whether this is a genuinely good deal.
Mention: how significant the savings are, whether history suggests prices may drop further, and a clear buy/wait recommendation.
Plain text only, no bullet points or markdown."""

        model = genai.GenerativeModel("gemini-2.0-flash")
        loop = asyncio.get_event_loop()
        response = await loop.run_in_executor(None, lambda: model.generate_content(prompt))
        return response.text.strip()

    except Exception as e:
        logger.error(f"Gemini alert reasoning error: {e}")
        return ""
