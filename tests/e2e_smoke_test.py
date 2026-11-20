#!/usr/bin/env python3
"""
End-to-End Smoke Test for Asma Al-Garably Portfolio
Launches an ephemeral HTTP server and verifies that all static assets,
scripts, styles, and the RAG index are served correctly with HTTP 200.
"""

import sys
import time
import json
import socket
import urllib.request
import threading
from http.server import HTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

PORTFOLIO_ROOT = Path(__file__).resolve().parent.parent

class PortfolioHTTPHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PORTFOLIO_ROOT), **kwargs)

    def log_message(self, format, *args):
        # Silence standard HTTP access logs during test
        pass

def run_smoke_test():
    print("=== Running End-to-End HTTP Smoke Test ===")
    
    # Bind to an ephemeral port
    server = HTTPServer(('127.0.0.1', 0), PortfolioHTTPHandler)
    port = server.server_port
    server_thread = threading.Thread(target=server.serve_forever, daemon=True)
    server_thread.start()
    
    base_url = f"http://127.0.0.1:{port}"
    print(f"[*] Ephemeral HTTP server active at: {base_url}")

    endpoints_to_test = [
        ("/", ["Asma Al-Garably", "Nour.AI", "Fatoorah AI", "rag-launcher", "rag-drawer"]),
        ("/css/main.css", ["--bg-primary", "--accent-primary"]),
        ("/css/portfolio.css", [".hero-section", ".project-card"]),
        ("/css/chatbot.css", [".rag-launcher", ".rag-drawer", ".rag-provenance-box"]),
        ("/js/data-service.js", ["PortfolioData", "Nour.AI", "ai-security-agent"]),
        ("/js/rag-engine.js", ["ServerlessRAGEngine", "cosineSimilarity", "synthesizeAnswer"]),
        ("/js/chatbot-ui.js", ["ChatbotUI", "rag-launcher", "handleSendMessage"]),
        ("/js/canvas-3d.js", ["AIAgenticCore3D", "buildCentralCore"]),
        ("/js/card-tilt.js", ["init3DTilt", "card-3d"]),
        ("/js/app.js", ["ThemeManager", "CaseStudyModal", "ProjectFilters"]),
        ("/data/knowledge_base/index.json", ["total_chunks", "chunks", "idf"]),
        ("/data/knowledge_base/bio.md", ["Asma Al-Garably", "Al-Aqsa University"]),
        ("/data/knowledge_base/nour_ai.md", ["Nour.AI", "Django"]),
        ("/data/knowledge_base/fatoorah_ai.md", ["Fatoorah AI", "ZATCA"]),
        ("/data/knowledge_base/n8n_sales_agent.md", ["n8n", "OpenAI"]),
        ("/data/knowledge_base/langchain_agents.md", ["LangChain", "ReAct"]),
        ("/data/knowledge_base/skills_tech_stack.md", ["Retrieval-Augmented Generation", "Python"]),
        ("/data/knowledge_base/contact_mentorship.md", ["asmaalgarably@gmail.com", "github.com/asmaalgarably"])
    ]

    passed = 0
    try:
        for path, required_snippets in endpoints_to_test:
            url = f"{base_url}{path}"
            req = urllib.request.Request(url)
            with urllib.request.urlopen(req, timeout=5) as response:
                status = response.status
                body = response.read().decode('utf-8', errors='replace')
                
                if status != 200:
                    print(f"  [FAIL] {path} returned HTTP {status}")
                    continue

                missing = [snip for snip in required_snippets if snip not in body]
                if missing:
                    print(f"  [FAIL] {path} missing required snippets: {missing}")
                    continue

                print(f"  [PASS] {path} (HTTP 200, verified {len(required_snippets)} content markers)")
                passed += 1

    finally:
        server.shutdown()
        server.server_close()
        print("[*] HTTP test server stopped.")

    print(f"\n==========================================")
    print(f"Smoke Test Summary: {passed}/{len(endpoints_to_test)} passed")
    if passed == len(endpoints_to_test):
        print("[SUCCESS] All endpoints and assets verified successfully over HTTP!")
        return 0
    else:
        print("[FAILURE] Some endpoints failed smoke test.")
        return 1

if __name__ == "__main__":
    sys.exit(run_smoke_test())
