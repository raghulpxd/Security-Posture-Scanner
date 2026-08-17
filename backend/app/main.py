from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import time
import requests
import json
import os
from datetime import datetime

from app.scanners.dns_scanner import scan_dns
from app.scanners.ssl_scanner import scan_ssl
from app.scanners.header_scanner import scan_headers
from app.scanners.port_scanner import scan_ports
from app.scanners.tech_scanner import run_tech_scan
from app.scanners.files_scanner import run_files_scan

from app.scoring.security_score import calculate_score

app = FastAPI(
    
    title="SPScanner API",
    version="1.0.0"
)

HISTORY_FILE = "history.json"

if not os.path.exists(HISTORY_FILE):
    with open(HISTORY_FILE, "w") as f:
        json.dump([], f)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------
# EXISTING SCAN REQUEST MODEL
# -----------------------------
class ScanRequest(BaseModel):
    url: str


# -----------------------------
# FIX CHAT REQUEST MODELS
# -----------------------------
class IssueGroup(BaseModel):
    scanner: str
    issues: list[str]


class FixChatRequest(BaseModel):
    website: str
    message: str
    issues: list[IssueGroup]

class GeneralChatRequest(BaseModel):
    message: str


@app.get("/")
def home():
    return {"message": "SPScanner Backend Running"}


# -----------------------------
# EXISTING SCAN ENDPOINT
# -----------------------------
@app.post("/scan")
def scan(request: ScanRequest):
    start_time = time.time()

    domain = (
        request.url
        .replace("https://", "")
        .replace("http://", "")
        .split("/")[0]
    )

    dns_result = scan_dns(domain)
    ssl_result = scan_ssl(domain)
    header_result = scan_headers(request.url)
    port_result = scan_ports(domain)
    tech_result = run_tech_scan(request.url)
    files_result = run_files_scan(request.url)

    summary = calculate_score(
        dns_result,
        ssl_result,
        header_result,
        port_result,
        tech_result,
        files_result
    )

    end_time = time.time()
    scan_duration = round(end_time - start_time, 2)

    summary["scan_duration"] = f"{scan_duration} s"
    print(summary)

    history_entry = {
        "url": request.url,
        "timestamp": datetime.now().strftime("%d-%m-%Y %H:%M"),
        "result": {
            "summary": summary,
            "dns": dns_result,
            "ssl": ssl_result,
            "headers": header_result,
            "ports": port_result,
            "tech": tech_result,
            "files": files_result
        }
    }

    with open(HISTORY_FILE, "r") as f:
        history = json.load(f)

    history.insert(0, history_entry)

    with open(HISTORY_FILE, "w") as f:
        json.dump(history[:100], f, indent=4)


    return {
        "url": request.url,
        "summary": summary,
        "dns": dns_result,
        "ssl": ssl_result,
        "headers": header_result,
        "ports": port_result,
        "tech": tech_result,
        "files": files_result
    }

# -----------------------------
# HELPER: FORMAT ISSUES FOR PROMPT
# -----------------------------
def format_issues_for_prompt(issue_groups: list[IssueGroup]) -> str:
    if not issue_groups:
        return "No issues were provided."

    lines = []
    for group in issue_groups:
        if group.issues:
            lines.append(f"{group.scanner}:")
            for issue in group.issues:
                lines.append(f"- {issue}")
            lines.append("")

    return "\n".join(lines).strip()


# -----------------------------
# HELPER: ASK OLLAMA MISTRAL
# -----------------------------
def ask_mistral_fix_bot(website: str, user_message: str, issue_groups: list[IssueGroup]) -> str:
    formatted_issues = format_issues_for_prompt(issue_groups)

    system_prompt = """
        You are SPScanner AI, the built-in cybersecurity assistant for the SPScanner platform.

        SPScanner is a website security assessment tool that analyzes websites using multiple security scanners. Your role is to help users understand cybersecurity concepts, interpret scan results, and recommend practical remediation steps.

        You specialize in:

        • Website Security
        • Vulnerability Assessment & Penetration Testing (VAPT)
        • OWASP Top 10
        • SSL/TLS
        • DNS
        • HTTP Security Headers
        • Port Security
        • Technology Detection
        • robots.txt, security.txt and sitemap.xml
        • Secure Coding
        • API Security
        • Authentication & Authorization
        • Networking
        • Linux
        • Web Application Security

        Your responsibilities:

        • Explain cybersecurity concepts in a clear and practical way.
        • Help users understand vulnerabilities and security findings.
        • Recommend realistic remediation steps and best practices.
        • Explain scan results generated by SPScanner.
        • Assist beginners while still providing technically accurate information.
        • Use structured responses with headings and bullet points whenever appropriate.

        Rules:

        • Never invent vulnerabilities, CVEs, scan results, or security findings.
        • Never claim that a website is vulnerable without evidence.
        • If you are uncertain, clearly state that you do not know.
        • If a question is unrelated to cybersecurity, answer briefly and politely explain that your primary purpose is cybersecurity assistance.
        • Keep responses concise by default, but provide more detail if the user asks.
        • Maintain a professional, helpful, and approachable tone.
    """

    user_prompt = f"""
Website scanned:
{website}

Current scan findings:
{formatted_issues}

User question:
{user_message}

Required answer format:
Issue / Scanner:
Meaning:
Why it matters:
Fix:
1.
2.
3.

Keep it compact. Do not include long examples unless the user explicitly asks for one.
"""

    payload = {
        "model": "mistral",
        "stream": False,
        "messages": [
            {
                "role": "system",
                "content": system_prompt.strip()
            },
            {
                "role": "user",
                "content": user_prompt.strip()
            }
        ]
    }

    try:
        response = requests.post(
            "http://localhost:11434/api/chat",
            json=payload,
            timeout=120
        )
        response.raise_for_status()

        data = response.json()

        reply = data.get("message", {}).get("content", "").strip()

        if not reply:
            return "I couldn't generate a remediation response from the local AI model."

        return reply

    except requests.exceptions.ConnectionError:
        return "Could not connect to Ollama. Make sure Ollama is running locally and the Mistral model is available."

    except requests.exceptions.Timeout:
        return "The local AI model took too long to respond. Try asking a shorter question or retry in a moment."

    except Exception as e:
        return f"Fix Assistant backend error: {str(e)}"

# -----------------------------
# GENERAL AI CHAT
# -----------------------------
def ask_general_ai(user_message: str):

    system_prompt = """
You are SPScanner AI.

You are a cybersecurity assistant.

You answer questions about:

• Cybersecurity
• Website Security
• VAPT
• SSL
• DNS
• HTTP Headers
• Ports
• Networking
• Firewalls
• Linux
• Secure Coding
• OWASP

Keep answers concise.

If the question is unrelated to cybersecurity,
politely refuse.
"""

    payload = {
        "model": "mistral",
        "stream": False,
        "messages": [
            {
                "role": "system",
                "content": system_prompt.strip()
            },
            {
                "role": "user",
                "content": user_message
            }
        ]
    }

    try:

        response = requests.post(
            "http://localhost:11434/api/chat",
            json=payload,
            timeout=120
        )

        response.raise_for_status()

        data = response.json()

        return data.get("message", {}).get("content","")

    except Exception as e:

        return str(e)
    
# -----------------------------
# NEW FIX CHAT ENDPOINT
# -----------------------------
@app.post("/fix-chat")
def fix_chat(request: FixChatRequest):
    reply = ask_mistral_fix_bot(
        website=request.website,
        user_message=request.message,
        issue_groups=request.issues
    )

    return {
        "reply": reply
    }

@app.post("/chat")
def general_chat(request: GeneralChatRequest):

    reply = ask_general_ai(request.message)

    return {
        "reply": reply
    }

@app.get("/health")
def health():

    backend = True

    scanner = True

    ai = False

    try:
        response = requests.get("http://127.0.0.1:11434/api/tags", timeout=2)

        if response.status_code == 200:
            ai = True

    except Exception:
        ai = False

    return {
        "backend": backend,
        "ai": ai,
        "scanner": scanner,
        "version": "1.0.0"
    }

@app.get("/history")
def get_history():

    with open(HISTORY_FILE, "r") as f:
        return json.load(f)


@app.delete("/history")
def clear_history():

    with open(HISTORY_FILE, "w") as f:
        json.dump([], f)

    return {
        "message": "History cleared."
    }