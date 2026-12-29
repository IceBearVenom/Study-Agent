"""All Gemini calls: embeddings, summaries, chat, question generation, and grading."""
import os
import time
from functools import lru_cache

import numpy as np
from google import genai
from google.genai import errors, types

from app.services.settings_service import DEFAULT_CHAT_MODEL, get_active_api_key

CHAT_MODEL = DEFAULT_CHAT_MODEL
FALLBACK_CHAT_MODELS = tuple(
    m.strip()
    for m in os.getenv(
        "GEMINI_FALLBACK_MODELS",
        "gemini-2.5-flash,gemini-2.5-flash-lite",
    ).split(",")
    if m.strip()
)
EMBEDDING_MODEL = os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-2")


@lru_cache(maxsize=4)
def _client_for_key(api_key: str):
    return genai.Client(api_key=api_key)


def get_client():
    api_key, _ = get_active_api_key()
    if not api_key:
        raise RuntimeError(
            "Gemini API key is not configured. Please add your API key in Settings."
        )
    return _client_for_key(api_key)


def _retry(call, max_attempts: int = 3):
    for attempt in range(max_attempts):
        try:
            return call()
        except errors.APIError as error:
            if error.code not in (429, 500, 503) or attempt == max_attempts - 1:
                raise
            # busy server: short waits, rate limit: longer waits
            base = 10 if error.code == 429 else 2
            wait = base * (attempt + 1)
            print(f"Gemini error {error.code}, retrying in {wait}s...")
            time.sleep(wait)


def _generate_with_fallback(call_for_model):
    """Try the primary chat model, falling back to healthy Flash models on 503/429/404."""
    models = list(dict.fromkeys([CHAT_MODEL, *FALLBACK_CHAT_MODELS]))
    last_error: Exception | None = None

    for idx, model_name in enumerate(models):
        is_last = idx == len(models) - 1
        try:
            return _retry(lambda m=model_name: call_for_model(m), max_attempts=3 if idx == 0 else 2)
        except errors.APIError as error:
            last_error = error
            if not is_last and error.code in (404, 429, 500, 503):
                next_model = models[idx + 1]
                print(
                    f"Gemini model '{model_name}' unavailable ({error.code}), "
                    f"falling back to '{next_model}'..."
                )
                continue
            raise

    if last_error:
        raise last_error
    raise RuntimeError("No Gemini chat models configured")


def embed(texts: list[str]):
    vectors = []
    for start in range(0, len(texts), 50):
        contents = [
            types.Content(parts=[types.Part.from_text(text=t)])
            for t in texts[start:start + 50]
        ]
        result = _retry(
            lambda c=contents: get_client().models.embed_content(
                model=EMBEDDING_MODEL,
                contents=c,
                config=types.EmbedContentConfig(output_dimensionality=768),
            ),
            max_attempts=5,
        )
        vectors += [e.values for e in result.embeddings]
    return np.array(vectors, dtype=np.float32)


def generate(system: str, contents) -> str:
    response = _generate_with_fallback(
        lambda model: get_client().models.generate_content(
            model=model,
            contents=contents,
            config=types.GenerateContentConfig(system_instruction=system),
        )
    )
    if not response.text:
        raise RuntimeError("The model returned an empty response")
    return response.text


def generate_json(system: str, contents, schema) -> str:
    response = _generate_with_fallback(
        lambda model: get_client().models.generate_content(
            model=model,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system,
                response_mime_type="application/json",
                response_schema=schema,
            ),
        )
    )
    if not response.text:
        raise RuntimeError("The model returned an empty response")
    return response.text
