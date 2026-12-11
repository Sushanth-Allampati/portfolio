# Sushanth portfolio

FastAPI backend (`main.py`) serving a static frontend (`static/`). Content lives in `data.json`.

## Run locally
    python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    uvicorn main:app --reload
Open http://localhost:8000

## Deploy on Render (free)
1. Push this folder to a GitHub repo.
2. Render dashboard > New > Blueprint (or Web Service) > pick the repo.
3. Build: `pip install -r requirements.txt`, Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`.
4. Optional: set `WEBHOOK_URL` (Discord/Slack webhook) to get contact messages instantly.
