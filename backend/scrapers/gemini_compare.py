import os
import json
import asyncio
import logging

logger = logging.getLogger(__name__)


async def compare_products(query: str, country: str = "us") -> dict:
    from scrapers.gemini_client import get_client, generate_with_fallback
    from google.genai import types

    client = get_client()
    if not client:
        return {}

    try:
        from scrapers.prices import get_all_prices

        loop = asyncio.get_event_loop()
        json_config = types.GenerateContentConfig(response_mime_type="application/json")

        # Step 1 — plan sub-queries
        plan_prompt = f"""The user searched for: "{query}" (country: {country.upper()})
Break this into 3-4 specific, comparable product options.
Return ONLY valid JSON:
{{
  "category": "product category name",
  "sub_queries": ["specific product 1", "specific product 2", "specific product 3"],
  "comparison_criteria": ["criterion 1", "criterion 2", "criterion 3"]
}}"""

        plan_response = await loop.run_in_executor(
            None, lambda: generate_with_fallback(client, plan_prompt, config=json_config)
        )
        plan = json.loads(plan_response.text)
        sub_queries = plan.get("sub_queries", [query])[:4]

        # Step 2 — fetch prices in parallel
        price_results = await asyncio.gather(*[get_all_prices(sq, country) for sq in sub_queries])

        options_data = []
        for sq, prices in zip(sub_queries, price_results):
            if prices:
                best = prices[0]
                options_data.append({
                    "product": sq,
                    "best_price": best.get("price_raw", "N/A"),
                    "best_price_num": best.get("price"),
                    "source": best.get("source", ""),
                    "num_results": len(prices),
                    "sample_prices": [
                        {"source": p["source"], "price_raw": p["price_raw"]} for p in prices[:4]
                    ],
                })
            else:
                options_data.append({"product": sq, "best_price": "Not found", "num_results": 0, "sample_prices": []})

        # Step 3 — synthesize ranked comparison
        criteria = ", ".join(plan.get("comparison_criteria", ["value", "features", "reliability"]))
        synthesis_prompt = f"""Compare these {plan.get('category', 'products')} for someone searching "{query}" in {country.upper()}.

Price data:
{json.dumps(options_data, indent=2)}

Criteria: {criteria}

Return ONLY valid JSON:
{{
  "category": "{plan.get('category', 'products')}",
  "summary": "one sentence on how to choose between these",
  "ranked": [
    {{
      "rank": 1,
      "product": "product name",
      "best_price": "price string",
      "source": "best source",
      "best_for": "who should buy this",
      "pros": ["pro1", "pro2"],
      "cons": ["con1"],
      "verdict": "one sentence"
    }}
  ]
}}"""

        synthesis_response = await loop.run_in_executor(
            None, lambda: generate_with_fallback(client, synthesis_prompt, config=json_config)
        )

        result = json.loads(synthesis_response.text)
        result["powered_by"] = "gemini (auto-selected)"
        return result

    except Exception as e:
        logger.error(f"Gemini compare error: {e}")
        return {}
