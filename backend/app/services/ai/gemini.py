"""All Gemini calls: embeddings, summaries and chat answers."""
import os
import time
from functools import lru_cache

import numpy as np
from google import genai
from google.genai import errors, types

CHAT_MODEL = os.getenv("GEMINI_CHAT_MODEL", "gemini-3.5-flash-lite")
EMBEDDING_MODEL = os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-2")


@lru_cache(maxsize=1)
def get_client():
    return genai.Client()


def _retry(call):
    for attempt in range(5):
        try:
            return call()
        except errors.APIError as error:
            if error.code not in (429, 500, 503) or attempt == 4:
                raise
            # busy server: short waits, rate limit: longer waits
            base = 15 if error.code == 429 else 3
            wait = base * (attempt + 1)
            print(f"Gemini error {error.code}, retrying in {wait}s...")
            time.sleep(wait)

def embed(texts: list[str]):
    vectors = []
    for start in range(0, len(texts), 50):
        contents = [
            types.Content(parts=[types.Part.from_text(text=t)])
            for t in texts[start:start + 50]
        ]
        result = _retry(lambda: get_client().models.embed_content(
            model=EMBEDDING_MODEL,
            contents=contents, 
            config=types.EmbedContentConfig(output_dimensionality=768),
        ))
        vectors += [e.values for e in result.embeddings]
    return np.array(vectors, dtype=np.float32)


def generate(system: str, contents) -> str:
    response = _retry(lambda: get_client().models.generate_content(
        model=CHAT_MODEL,
        contents=contents,
        config=types.GenerateContentConfig(system_instruction=system),
    ))
    if not response.text:
        raise RuntimeError("The model returned an empty response")
    return response.text


def generate_json(system: str, contents, schema) -> str:
    response = _retry(lambda: get_client().models.generate_content(
        model=CHAT_MODEL,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=system,
            response_mime_type="application/json",
            response_schema=schema,
        ),
    ))
    if not response.text:
        raise RuntimeError("The model returned an empty response")
    return response.text
