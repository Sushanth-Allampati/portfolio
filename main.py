"""Portfolio backend: serves the site, the profile API and a contact endpoint."""
import json, os, time, urllib.request
from collections import defaultdict
from pathlib import Path
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr, Field

BASE = Path(__file__).parent
PROFILE = json.loads((BASE / "data.json").read_text(encoding="utf-8"))
MESSAGES = Path(os.getenv("MESSAGES_FILE", BASE / "messages.jsonl"))
WEBHOOK = os.getenv("WEBHOOK_URL")  # optional: Discord/Slack-compatible webhook
hits: dict[str, list[float]] = defaultdict(list)

app = FastAPI(title="Sushanth Portfolio", docs_url=None, redoc_url=None)


class Contact(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    message: str = Field(min_length=10, max_length=2000)
    website: str = ""  # honeypot, real users leave it empty


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/profile")
def profile():
    return PROFILE


@app.post("/api/contact")
def contact(body: Contact, request: Request):
    ip = request.headers.get("x-forwarded-for", request.client.host).split(",")[0].strip()
    now = time.time()
    hits[ip] = [t for t in hits[ip] if now - t < 3600]
    if len(hits[ip]) >= 5:
        raise HTTPException(429, "Too many messages. Try again in an hour.")
    if body.website:  # bot filled the honeypot; pretend success
        return {"ok": True}
    hits[ip].append(now)
    entry = {"t": now, "name": body.name, "email": body.email, "message": body.message}
    with MESSAGES.open("a", encoding="utf-8") as f:
        f.write(json.dumps(entry) + "\n")
    if WEBHOOK:
        try:
            text = f"New message from {body.name} <{body.email}>:\n{body.message}"[:1900]
            payload = json.dumps({"content": text, "allowed_mentions": {"parse": []}}).encode()
            headers = {"Content-Type": "application/json", "User-Agent": "portfolio-contact/1.0"}
            urllib.request.urlopen(urllib.request.Request(WEBHOOK, payload, headers), timeout=5)
        except Exception as e:
            print("Webhook failed:", e)
    return {"ok": True}


@app.get("/")
def index():
    return FileResponse(BASE / "static" / "index.html")


app.mount("/", StaticFiles(directory=BASE / "static"), name="static")
