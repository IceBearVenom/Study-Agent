"""Build the Study Agent FastAPI backend as a standalone Windows .exe and copy it
into Tauri's sidecar binaries folder."""
import shutil
import subprocess
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
REPO_ROOT = BACKEND_DIR.parent
DIST_EXE = BACKEND_DIR / "dist" / "study-agent-backend.exe"
TAURI_BINARIES_DIR = REPO_ROOT / "frontend" / "src-tauri" / "binaries"
TAURI_SIDECAR_EXE = TAURI_BINARIES_DIR / "study-agent-backend-x86_64-pc-windows-msvc.exe"

HIDDEN_IMPORTS = [
    "uvicorn.logging",
    "uvicorn.loops",
    "uvicorn.loops.auto",
    "uvicorn.protocols",
    "uvicorn.protocols.http",
    "uvicorn.protocols.http.auto",
    "uvicorn.protocols.websockets",
    "uvicorn.protocols.websockets.auto",
    "uvicorn.lifespan",
    "uvicorn.lifespan.on",
    "sqlalchemy.dialects.sqlite",
    "multipart",
    "python_multipart",
    "truststore",
]

COLLECT_DATA = [
    "docx",
    "pptx",
    "certifi",
]

COLLECT_SUBMODULES = [
    "pymupdf",
    "google.genai",
]


def main():
    cmd = [
        sys.executable,
        "-m",
        "PyInstaller",
        "--noconfirm",
        "--clean",
        "--onefile",
        "--name",
        "study-agent-backend",
        "--paths",
        str(BACKEND_DIR),
    ]
    for mod in HIDDEN_IMPORTS:
        cmd += ["--hidden-import", mod]
    for pkg in COLLECT_DATA:
        cmd += ["--collect-data", pkg]
    for pkg in COLLECT_SUBMODULES:
        cmd += ["--collect-submodules", pkg]

    # Exclude unused heavy ML packages if present in the venv to keep .exe lean
    for exclude in ["onnxruntime", "pymupdf_layout", "pymupdf4llm", "xlsxwriter", "tabulate", "networkx"]:
        cmd += ["--exclude-module", exclude]

    cmd.append(str(BACKEND_DIR / "server.py"))

    print("Running:", " ".join(cmd))
    subprocess.run(cmd, cwd=BACKEND_DIR, check=True)

    if not DIST_EXE.exists():
        raise FileNotFoundError(f"Expected built executable at {DIST_EXE}")

    TAURI_BINARIES_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy2(DIST_EXE, TAURI_SIDECAR_EXE)
    size_mb = DIST_EXE.stat().st_size / (1024 * 1024)
    print(f"Built {DIST_EXE} ({size_mb:.1f} MB)")
    print(f"Copied Tauri sidecar to {TAURI_SIDECAR_EXE}")


if __name__ == "__main__":
    main()
