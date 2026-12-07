import os
import logging

logger = logging.getLogger(__name__)

_groq_model = None  # cached after first successful detection


def _get_model(client) -> str:
    """Pick the first available chat model from this Groq account."""
    global _groq_model
    if _groq_model:
        return _groq_model
    # Preferred models in order — first one that exists wins
    preferred = [
        "qwen/qwen3.8-27b",
        "openai/gpt-oss-20b",
        "openai/gpt-oss-120b",
        "allam-2-7b",
        "llama-3.3-70b-versatile",
        "llama-3.1-8b-instant",
        "gemma2-9b-it",
        "mixtral-8x7b-32768",
    ]
    try:
        available = {m.id for m in client.models.list().data}
        for m in preferred:
            if m in available:
                _groq_model = m
                logger.info(f"Using Groq model: {m}")
                return m
        # Fallback: just use whatever is first
        if available:
            _groq_model = next(iter(available))
            logger.info(f"Fallback Groq model: {_groq_model}")
            return _groq_model
    except Exception as e:
        logger.warning(f"Could not list Groq models: {e}")
    return preferred[0]  # last resort


def get_verdict(query: str, reddit_posts: list[dict]) -> str:
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key:
        logger.warning("GROQ_API_KEY not set or empty")
        return ""

    try:
        from groq import Groq
        client = Groq(api_key=api_key)
        model = _get_model(client)

        if reddit_posts:
            snippets = []
            for p in reddit_posts[:10]:
                text = p.get("text") or ""
                snippets.append(f"- [{p.get('sentiment','?')}] {p.get('title','')}. {text[:200]}")
            context = "Reddit discussions:\n" + "\n".join(snippets)
        else:
            context = "No Reddit discussions found."

        prompt = (
            f"You are a shopping assistant. Write a 2-3 sentence verdict about '{query}' "
            f"as a product. Use the Reddit data if available, otherwise use your general knowledge.\n\n"
            f"Format: Start with 'Based on community discussions,' or 'Based on general knowledge,' "
            f"then summarize sentiment, key pros, and key cons.\n\n"
            f"{context}\n\nVerdict:"
        )

        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=200,
            temperature=0.4,
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        logger.error(f"Groq error: {e}")
        global _groq_model
        _groq_model = None  # reset so it retries model detection next time
        return ""
