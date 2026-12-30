"""Frozen-friendly entrypoint for packaging Study Agent backend as an executable."""
import multiprocessing
import os
import threading
import time

import psutil
import uvicorn

from app.app import app


def _watch_parent_process():
    """Exit immediately if the parent Tauri desktop app terminates."""
    raw_pid = os.getenv("STUDY_AGENT_PARENT_PID")
    if not raw_pid:
        return
    try:
        parent_pid = int(raw_pid)
    except ValueError:
        return

    def _loop():
        while True:
            time.sleep(1.0)
            if not psutil.pid_exists(parent_pid):
                os._exit(0)
            try:
                proc = psutil.Process(parent_pid)
                if proc.status() == psutil.STATUS_ZOMBIE:
                    os._exit(0)
            except psutil.NoSuchProcess:
                os._exit(0)
            except psutil.AccessDenied:
                pass

    threading.Thread(target=_loop, daemon=True, name="parent-watchdog").start()


def main():
    multiprocessing.freeze_support()
    _watch_parent_process()
    host = os.getenv("STUDY_AGENT_HOST", "127.0.0.1")
    port = int(os.getenv("STUDY_AGENT_PORT", "8000"))
    uvicorn.run(app, host=host, port=port, log_level="info")


if __name__ == "__main__":
    main()
