import os
import json
import logging
from datetime import date

logger = logging.getLogger(__name__)

_groq_model = None


def _get_model(client) -> str:
    global _groq_model
    if _groq_model:
        return _groq_model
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
        if available:
            skip = {"whisper", "guard", "orpheus", "safeguard"}
            chat = [m for m in available if not any(s in m for s in skip)]
            if chat:
                _groq_model = chat[0]
                return _groq_model
    except Exception as e:
        logger.warning(f"Could not list Groq models: {e}")
    return preferred[0]


def get_verdict(query: str, reddit_posts: list[dict]) -> dict:
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key:
        return {}

    try:
        from groq import Groq
        client = Groq(api_key=api_key)
        model = _get_model(client)

        reddit_context = ""
        if reddit_posts:
            snippets = []
            for p in reddit_posts[:8]:
                text = p.get("text") or ""
                snippets.append(f"- [{p.get('sentiment','?')}] {p.get('title','')}. {text[:150]}")
            reddit_context = "Reddit community discussions:\n" + "\n".join(snippets)
        else:
            reddit_context = "No Reddit discussions available — use your own product knowledge."

        today = date.today().strftime("%B %d, %Y")
        prompt = f"""You are an expert shopping advisor. Today's date is {today}.
Your training data may be outdated — if Reddit discussions are provided, treat them as the most current source of truth about this product. Do not say a product is "not yet released" if Reddit discussions about it exist.

Analyze "{query}" and return a JSON response.

{reddit_context}

Return ONLY valid JSON in this exact format:
{{
  "verdict": "2-3 sentence overall verdict on whether this is a good buy and why",
  "rating": "Good Buy" | "Worth Considering" | "Skip It",
  "pros": ["pro 1", "pro 2", "pro 3"],
  "cons": ["con 1", "con 2"],
  "competitors": [
    {{"name": "Competitor Product Name", "reason": "why consider it instead"}},
    {{"name": "Competitor 2", "reason": "reason"}}
  ],
  "best_for": "one sentence on who this product is best suited for"
}}

Use Reddit data if available, otherwise use your own knowledge about this product."""

        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=600,
            temperature=0.4,
        )
        text = response.choices[0].message.content.strip()
        # Extract JSON from response (handle markdown code blocks)
        if "```" in text:
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        return json.loads(text.strip())
    except Exception as e:
        logger.error(f"Groq error: {e}")
        global _groq_model
        _groq_model = None
        return {}
