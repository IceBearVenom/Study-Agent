# Study Agent

Study Agent is an AI-powered desktop and web study companion that helps university students organize course materials, summarize documents, ask grounded questions, generate difficulty-calibrated practice exams, and solve assignments interactively.

## Features

- **Subject Organization**: Create subjects with credits and isolated per-subject SQLite databases and file folders.
- **Material Summarizer & Highlight-to-Ask Chat**: Upload `.pdf`, `.docx`, or `.pptx` lecture files (with optional Tesseract OCR for scanned PDFs), read generated Markdown + LaTeX summaries, highlight any passage to ask the AI, and chat grounded in your course materials (RAG).
- **Practice Question Generator**: Generate questions at **Easy**, **Medium**, **Hard**, or **HOTS** (Higher-Order Thinking Skills) difficulty from your subject materials. Automatically detects and prioritizes question styles from your uploaded materials—or from an optional uploaded lecturer exercise/reference file—with live frontend preview (KaTeX math) and print-ready **A4 PDF export** (with toggleable answer key & explanations).
- **Interactive Assignment Helper**: Upload assignments (`.pdf`, `.docx`, `.pptx`) linked to a subject from your database. Questions are automatically extracted into interactive **Multiple Choice** cards or **Brief Description** text inputs, checked by AI against your subject's materials with explanations for both right and wrong answers, and saved in the subject database and `assignments/` folder.

## Tech Stack

- **Backend**: Python 3.12+, FastAPI, SQLAlchemy (SQLite), Google Gemini (`google-genai`), PyMuPDF (`pymupdf`), `python-docx`, `python-pptx`, NumPy
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, `react-markdown` + `KaTeX`, Lucide Icons
- **Desktop Wrapper**: Tauri v2 (Rust)

## Project Structure

```text
Study Agent/
├── README.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── pyproject.toml
│   ├── app/
│   │   ├── app.py                  # FastAPI entrypoint
│   │   ├── database.py             # SQLite & subject folder management
│   │   ├── api/v1/routers/         # subjects, materials, questions, assignments
│   │   ├── models/                 # SQLAlchemy models
│   │   ├── schemas/                # Pydantic schemas
│   │   └── services/               # Gemini AI, RAG, question gen, PDF, assignments
│   └── data/                       # (gitignored) Local databases & uploaded files
│       ├── subject.db
│       └── Subjects/<Subject>/
│           ├── <Subject>.db
│           ├── materials/          # Uploaded lecture PDF/DOCX/PPTX
│           └── assignments/        # Uploaded assignment PDF/DOCX/PPTX
└── frontend/
    ├── package.json
    ├── vite.config.ts
    ├── src/                        # React + TypeScript UI
    └── src-tauri/                  # Tauri v2 desktop app configuration & Rust shell
```

---

## Getting Started

You can run Study Agent in two ways: downloading the pre-built Windows installer (`.exe`), or setting it up manually from source (in a browser or as a Tauri desktop preview app).

### Option 1: Download the `.exe` (Windows)

1. Go to the project's **Releases** page and download the latest Windows installer (`Study-Agent_*_x64-setup.exe` or `.msi`).
2. Run the `.exe` installer and follow the on-screen prompts.
3. Ensure **Microsoft Edge WebView2** is installed (pre-installed on Windows 11 and most Windows 10 systems).
4. If the backend is not bundled as a sidecar in your release, start the backend server once (see **Step 1: Backend Setup** below) so the desktop app can connect to `http://localhost:8000`.
5. Launch **Study Agent** from your Start Menu or Desktop shortcut.

---

### Option 2: Manual Setup (From Source)

#### Prerequisites

- **Python 3.12+** and [`uv`](https://docs.astral.sh/uv/) (recommended) or `pip`
- **Node.js 18+** and **npm**
- A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)
- *(Optional — required only for Tauri desktop preview / building `.exe`)*:
  - **Rust** toolchain (`rustup` / `cargo`)
  - **Windows**: Visual Studio C++ Build Tools (Desktop development with C++) and WebView2 Runtime
  - **macOS / Linux**: Follow the [Tauri v2 system prerequisites](https://v2.tauri.app/start/prerequisites/)
- *(Optional — for image-only/scanned PDFs)*: **Tesseract OCR** installed on your system with `eng` and `ind` language packs.

#### Step 1: Set Up and Run the Backend

1. Open a terminal and navigate to `backend/`:
   ```bash
   cd backend
   ```

2. Create your environment file from the example template:
   ```bash
   # PowerShell (Windows)
   Copy-Item .env.example .env

   # macOS / Linux
   cp .env.example .env
   ```

3. Edit `backend/.env` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_CHAT_MODEL=gemini-3.5-flash-lite
   GEMINI_EMBEDDING_MODEL=gemini-embedding-2
   ```
   > **Security note:** Never commit `backend/.env` to Git — it is already listed in `.gitignore`.

4. Install Python dependencies:
   ```bash
   # Using uv (recommended)
   uv sync
   ```
   *(Or with standard `venv` + `pip`: `python -m venv .venv`, activate it, and run `pip install -e .`)*

5. Start the FastAPI server:
   ```bash
   # Using uv (loads backend/.env automatically)
   uv run --env-file .env uvicorn app.app:app --host 127.0.0.1 --port 8000 --reload
   ```
   *(Or with activated `.venv`: `uvicorn app.app:app --env-file .env --host 127.0.0.1 --port 8000 --reload`)*

   Verify it is running by visiting `http://127.0.0.1:8000/health` (or interactive API docs at `http://127.0.0.1:8000/docs`).

#### Step 2: Set Up and Run the Frontend

Open a **second terminal** and install frontend dependencies:

```bash
cd frontend
npm install
```

Then choose how you want to run the UI:

##### Option 2A: Run in Your Browser (Vite Dev Server)

```bash
npm run dev
```

Open `http://localhost:5178` in your browser.

##### Option 2B: Run as a Tauri Desktop Preview App

1. Check that `frontend/src-tauri/tauri.conf.json` has `build.devUrl` matching Vite's port in `frontend/vite.config.ts` (`http://localhost:5178`):
   ```json
   "build": {
     "beforeDevCommand": "npm run dev",
     "devUrl": "http://localhost:5178",
     "beforeBuildCommand": "npm run build",
     "frontendDist": "../dist"
   }
   ```
2. Launch the Tauri desktop preview window:
   ```bash
   npm run tauri dev
   ```
   Tauri will automatically start Vite, compile the Rust wrapper (the first build takes a few minutes), and open the native desktop window.

---

## Building Into a Standalone Desktop App (`.exe` / `.msi`)

To package the frontend + Tauri wrapper into an installable desktop application:

1. **Install build prerequisites**: Make sure Rust (`cargo --version`) and Tauri v2 OS dependencies (on Windows: MSVC C++ Build Tools) are installed.
2. **Customize app metadata** in `frontend/src-tauri/tauri.conf.json`:
   - Set `"productName"` (e.g., `"Study Agent"`), `"version"`, `"identifier"` (e.g., `"com.yourname.studyagent"`), and `app.windows[0].title`.
   - Ensure app icons in `frontend/src-tauri/icons/` are configured (or regenerate them with `npx tauri icon path/to/icon.png`).
3. **Verify the frontend production bundle**:
   ```bash
   cd frontend
   npm run build
   ```
4. **Build the desktop application & installers**:
   ```bash
   npm run tauri build
   ```
5. **Locate your built `.exe` / installer**:
   - **NSIS Windows Installer (`.exe`)**: `frontend/src-tauri/target/release/bundle/nsis/`
   - **Windows MSI Installer (`.msi`)**: `frontend/src-tauri/target/release/bundle/msi/`
   - **Standalone Executable (`.exe`)**: `frontend/src-tauri/target/release/`

> **Shipping with the Backend:** By default, the desktop app talks to the FastAPI backend at `http://localhost:8000`. If you want end users to install a single `.exe` without running Python separately, package the Python backend with PyInstaller (or Nuitka) into a binary and register it as a [Tauri Sidecar](https://v2.tauri.app/develop/sidecar/) in `tauri.conf.json`.

---

## Security & Ignored Files

The root `.gitignore` is configured to prevent committing sensitive or local-only files, including:

- Environment secrets (`.env`, `.env.*`, API keys, certificates/signing keys such as `*.pem`, `*.key`, `*.p12`, `credentials*.json`)
- Local SQLite databases and user-uploaded materials/assignments (`backend/data/`, `*.db`, `*.sqlite*`)
- Virtual environments, `node_modules/`, build outputs (`dist/`, `target/`), and compiled installers (`*.exe`, `*.msi`)
