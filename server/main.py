"""Optional contact-form backend (use with provider: 'custom' in js/config.js).

Run:  pip install -r requirements.txt
      cp .env.example .env   # fill in SMTP details
      uvicorn main:app --port 8000
"""
import os
import smtplib
import time
from email.message import EmailMessage

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, EmailStr, Field

load_dotenv()

SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASS = os.getenv("SMTP_PASS", "")
MAIL_TO = os.getenv("MAIL_TO", SMTP_USER)
ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5500,http://127.0.0.1:5500").split(",")
    if o.strip()
]

app = FastAPI(title="Portfolio contact API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)

_last_hit: dict[str, float] = {}  # naive per-IP rate limit (1 message / 20 s)


class Contact(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    subject: str = Field(default="Hello from your portfolio", max_length=160)
    message: str = Field(min_length=10, max_length=3000)


def _send(c: Contact) -> None:
    subject = (c.subject or "Hello from your portfolio").replace("\r", " ").replace("\n", " ")
    msg = EmailMessage()
    msg["From"] = SMTP_USER or MAIL_TO
    msg["To"] = MAIL_TO
    msg["Reply-To"] = c.email
    msg["Subject"] = subject
    msg.set_content(f"From: {c.name} <{c.email}>\n\n{c.message}")
    smtp_cls = smtplib.SMTP_SSL if SMTP_PORT == 465 else smtplib.SMTP
    with smtp_cls(SMTP_HOST, SMTP_PORT, timeout=15) as s:
        if SMTP_PORT != 465 and os.getenv("SMTP_STARTTLS", "1") == "1":
            s.starttls()
        if SMTP_USER and SMTP_PASS:
            s.login(SMTP_USER, SMTP_PASS)
        s.send_message(msg)


@app.post("/contact")
async def contact(c: Contact, request: Request):
    ip = request.client.host if request.client else "?"
    now = time.time()
    if now - _last_hit.get(ip, 0) < 20:
        raise HTTPException(429, "Please wait a few seconds before sending another message.")
    _last_hit[ip] = now
    if not MAIL_TO:
        raise HTTPException(500, "Server email is not configured.")
    try:
        await run_in_threadpool(_send, c)
    except Exception:
        raise HTTPException(502, "Could not send the email right now.")
    return {"ok": True}


@app.get("/health")
def health():
    return {"ok": True}
