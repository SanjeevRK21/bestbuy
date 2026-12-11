import os
import logging

logger = logging.getLogger(__name__)

MODELS = [
    "gemini-2.5-flash",
    "gemini-3.8-flash",
    "gemini-2.0-flash-lite",
    "gemini-1.5-flash",
]


def get_client():
    from google import genai
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None
    return genai.Client(api_key=api_key)


def generate_with_fallback(client, contents, config=None):
    """Try each model in MODELS order, return first successful response."""
    from google.genai import types
    last_err = None
    for model in MODELS:
        try:
            response = client.models.generate_content(
                model=model, contents=contents, config=config
            )
            logger.info(f"Gemini generate succeeded with {model}")
            return response
        except Exception as e:
            logger.warning(f"Gemini model {model} failed: {e}")
            last_err = e
    raise last_err


def create_chat_with_fallback(client, config=None, history=None):
    """Try each model in MODELS order, return first successful chat."""
    last_err = None
    for model in MODELS:
        try:
            kwargs = {"model": model, "config": config}
            if history:
                kwargs["history"] = history
            chat = client.chats.create(**kwargs)
            logger.info(f"Gemini chat created with {model}")
            return chat, model
        except Exception as e:
            logger.warning(f"Gemini chat model {model} failed: {e}")
            last_err = e
    raise last_err
