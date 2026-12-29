"""Frozen-friendly entrypoint for packaging Study Agent backend as an executable."""
import multiprocessing
import os

import uvicorn

from app.app import app


def main():
    multiprocessing.freeze_support()
    host = os.getenv("STUDY_AGENT_HOST", "127.0.0.1")
    port = int(os.getenv("STUDY_AGENT_PORT", "8000"))
    uvicorn.run(app, host=host, port=port, log_level="info")


if __name__ == "__main__":
    main()
