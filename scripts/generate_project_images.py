"""
Generate ultra-high-resolution, visually stunning project preview mockups (1200x675 px)
for Asma Al-Garably's 6 production engineering case studies.
Uses PIL to render dark-mode obsidian & emerald UI dashboards with crisp typography.
"""
import os
import math
from PIL import Image, ImageDraw, ImageFont

OUTPUT_DIR = r"C:\Users\ACER\.gemini\antigravity\scratch\asma-portfolio\assets\projects"
os.makedirs(OUTPUT_DIR, exist_ok=True)

W, H = 1200, 675

# Fonts
FONT_UI_BOLD_LG = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 26)
FONT_UI_BOLD = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 20)
FONT_UI_SEMIBOLD = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 16)
FONT_UI_REGULAR = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 15)
FONT_UI_SMALL = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 13)
FONT_UI_TINY = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 11)

FONT_CODE_BOLD = ImageFont.truetype("C:/Windows/Fonts/consolab.ttf", 16)
FONT_CODE = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 14)
FONT_CODE_SM = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 12)

# Color Palette
BG_DARK = (9, 9, 11)          # #09090b obsidian
BG_PANEL = (17, 24, 39)       # #111827 deep slate
BG_CARD = (24, 33, 53)        # #182135 card surface
BG_ELEVATED = (30, 41, 59)    # #1e293b
BORDER_MUTED = (39, 39, 42)   # #27272a
BORDER_CYAN = (6, 182, 212)   # #06b6d4
TEXT_WHITE = (244, 244, 245)
TEXT_MUTED = (161, 161, 170)
TEXT_DIM = (113, 113, 122)

EMERALD = (16, 185, 129)      # #10b981
EMERALD_BG = (6, 78, 59)      # #064e3b
CYAN = (6, 182, 212)          # #06b6d4
CYAN_BG = (8, 51, 68)
AMBER = (245, 158, 11)        # #f59e0b
PURPLE = (168, 85, 247)       # #a855f7
RED = (239, 68, 68)
BLUE = (59, 130, 246)


def draw_window_frame(draw, title, subtitle="", dot_color=EMERALD):
    # Base canvas background
    draw.rectangle([0, 0, W, H], fill=BG_DARK)
    
    # Subtle grid background
    for x in range(0, W, 40):
        draw.line([(x, 0), (x, H)], fill=(18, 18, 24), width=1)
    for y in range(0, H, 40):
        draw.line([(0, y), (W, y)], fill=(18, 18, 24), width=1)
        
    # Main outer card container with rounded corners and border
    margin = 24
    draw.rounded_rectangle([margin, margin, W - margin, H - margin], radius=16, fill=BG_PANEL, outline=(38, 48, 70), width=2)
    
    # Title bar
    th = 54
    draw.rounded_rectangle([margin, margin, W - margin, margin + th], radius=16, fill=(15, 20, 30))
    # Flatten bottom corners of titlebar
    draw.rectangle([margin, margin + th - 16, W - margin, margin + th], fill=(15, 20, 30))
    draw.line([(margin, margin + th), (W - margin, margin + th)], fill=(38, 48, 70), width=1)
    
    # Traffic dots
    dot_y = margin + 27
    draw.ellipse([margin + 20, dot_y - 6, margin + 32, dot_y + 6], fill=(239, 68, 68))
    draw.ellipse([margin + 40, dot_y - 6, margin + 52, dot_y + 6], fill=(245, 158, 11))
    draw.ellipse([margin + 60, dot_y - 6, margin + 72, dot_y + 6], fill=(16, 185, 129))
    
    # Address/title pill in center
    pill_w = 460
    pill_x = (W - pill_w) // 2
    pill_y = margin + 12
    draw.rounded_rectangle([pill_x, pill_y, pill_x + pill_w, pill_y + 30], radius=8, fill=(24, 32, 48), outline=(45, 58, 85), width=1)
    
    # Title text
    draw.text((pill_x + 16, pill_y + 6), title, font=FONT_UI_SEMIBOLD, fill=TEXT_WHITE)
    
    # Status pill on right
    if subtitle:
        sw = 220
        sx = W - margin - sw - 20
        sy = margin + 12
        draw.rounded_rectangle([sx, sy, sx + sw, sy + 30], radius=8, fill=(10, 40, 30), outline=EMERALD, width=1)
        draw.ellipse([sx + 14, sy + 10, sx + 22, sy + 18], fill=EMERALD)
        draw.text((sx + 30, sy + 6), subtitle, font=FONT_UI_SMALL, fill=TEXT_WHITE)


# -------------------------------------------------------------
# 1. AI Security Agent Mockup
# -------------------------------------------------------------
def generate_ai_security_agent():
    img = Image.new("RGB", (W, H), BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_window_frame(draw, "security-sentinel.internal/langgraph-agent", "● LangGraph Loop Active")
    
    # Left Column: Agent Graph Visualization
    cx, cy = 54, 102
    cw, ch = 520, 520
    draw.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=12, fill=BG_CARD, outline=(40, 52, 76), width=1)
    draw.text((cx + 24, cy + 20), "LangGraph Autonomous Agent Pipeline", font=FONT_UI_BOLD, fill=TEXT_WHITE)
    draw.text((cx + 24, cy + 46), "Multi-step ReAct loop with prompt injection containment", font=FONT_UI_SMALL, fill=CYAN)
    
    # Nodes in pipeline
    nodes = [
        ("1. Inbound Threat Ingestion", "Daily RSS & CISA Feed Parser", EMERALD),
        ("2. XML Injection Boundary", "<untrusted_data> Strict Sandbox", RED),
        ("3. Pydantic Chain-of-Thought", "Structured Reasoning Validation", AMBER),
        ("4. 3-Pass Critical Voting", "Self-Consistency Multi-Sample", PURPLE),
        ("5. Automated CI/CD Dispatch", "Arabic Briefing via GitHub Actions", CYAN),
    ]
    
    ny = cy + 85
    for i, (ntitle, nsub, ncol) in enumerate(nodes):
        # Node box
        draw.rounded_rectangle([cx + 24, ny, cx + cw - 24, ny + 62], radius=8, fill=(28, 38, 58), outline=ncol, width=1)
        # Left status bar
        draw.rounded_rectangle([cx + 24, ny, cx + 32, ny + 62], radius=4, fill=ncol)
        # Title and sub
        draw.text((cx + 46, ny + 11), ntitle, font=FONT_UI_SEMIBOLD, fill=TEXT_WHITE)
        draw.text((cx + 46, ny + 34), nsub, font=FONT_UI_SMALL, fill=TEXT_MUTED)
        
        # Status chip
        chip_w = 90
        chip_x = cx + cw - 24 - chip_w - 12
        draw.rounded_rectangle([chip_x, ny + 16, chip_x + chip_w, ny + 46], radius=6, fill=(16, 24, 38), outline=ncol, width=1)
        draw.text((chip_x + 14, ny + 22), "VERIFIED", font=FONT_UI_TINY, fill=ncol)
        
        # Connecting wire down
        if i < len(nodes) - 1:
            draw.line([(cx + 40, ny + 62), (cx + 40, ny + 85)], fill=(80, 95, 125), width=2)
            draw.ellipse([cx + 37, ny + 71, cx + 43, ny + 77], fill=ncol)
            
        ny += 85
        
    # Right Column: Live Terminal Telemetry
    rx = cx + cw + 24
    rw = W - 54 - rx
    rh = 520
    draw.rounded_rectangle([rx, cy, rx + rw, cy + rh], radius=12, fill=(12, 16, 24), outline=(40, 52, 76), width=1)
    
    # Terminal header
    draw.rounded_rectangle([rx, cy, rx + rw, cy + 42], radius=12, fill=(18, 24, 36))
    draw.rectangle([rx, cy + 30, rx + rw, cy + 42], fill=(18, 24, 36))
    draw.text((rx + 20, cy + 12), "TERMINAL TELEMETRY — GEMINI 2.5 FLASH", font=FONT_CODE_BOLD, fill=CYAN)
    
    logs = [
        ("[08:00:01 UTC] Ingesting CISA threat feed (14 new advisories)...", TEXT_MUTED),
        ("[08:00:02 UTC] Parsing raw payload with XML tags isolation:", TEXT_MUTED),
        ("  <untrusted_data>CVE-2026-4891 Remote Code Execution</untrusted_data>", (140, 180, 255)),
        ("[08:00:03 UTC] Checking Prompt Injection Vectors: NONE DETECTED", EMERALD),
        ("[08:00:04 UTC] Running Pydantic CoT reasoning graph...", TEXT_MUTED),
        ("  Threat Level: CRITICAL (CVSS v3.1: 9.8)", (255, 100, 100)),
        ("  Affected Infrastructure: Enterprise Django Web Gateways", TEXT_WHITE),
        ("[08:00:05 UTC] Multi-sample voting round 1/3: CONFIRMED (100% agreement)", PURPLE),
        ("[08:00:06 UTC] Multi-sample voting round 2/3: CONFIRMED (100% agreement)", PURPLE),
        ("[08:00:07 UTC] Multi-sample voting round 3/3: CONFIRMED (100% agreement)", PURPLE),
        ("[08:00:08 UTC] Generating Arabic Intelligence Briefing for Security Team:", EMERALD),
        ("  تقرير أمني: تم رصد ثغرة حرجة رقم CVE-2026-4891 تتطلب التحديث الفوري.", (140, 250, 190)),
        ("[08:00:09 UTC] Dispatched GitHub Actions runner #142 (exit_code=0)", CYAN),
        ("[08:00:10 UTC] Execution time: 1.84s | Tokens consumed: 1,420 | Status: OK", EMERALD),
    ]
    
    ly = cy + 58
    for line, lcol in logs:
        draw.text((rx + 20, ly), line, font=FONT_CODE_SM, fill=lcol)
        ly += 27
        
    # Bottom stats bar in terminal
    draw.rounded_rectangle([rx + 20, cy + rh - 60, rx + rw - 20, cy + rh - 18], radius=8, fill=(20, 28, 44), outline=EMERALD, width=1)
    draw.text((rx + 36, cy + rh - 45), "DEFENSE: XML BOUNDARY  •  MODEL: GEMINI 2.5 FLASH  •  ACCURACY: 100%", font=FONT_CODE_SM, fill=TEXT_WHITE)
    
    img.save(os.path.join(OUTPUT_DIR, "ai-security-agent.png"), quality=95)
    print("Saved ai-security-agent.png")


# -------------------------------------------------------------
# 2. Nour.AI Conversational Web Platform Mockup
# -------------------------------------------------------------
def generate_nour_ai():
    img = Image.new("RGB", (W, H), BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_window_frame(draw, "nour-ai.internal/workspace/chat", "● Streaming Django 5.0")
    
    # Left Sidebar: Chat sessions & Knowledge Bases
    sx, sy = 54, 102
    sw, sh = 280, 520
    draw.rounded_rectangle([sx, sy, sx + sw, sy + sh], radius=12, fill=(16, 22, 34), outline=(38, 48, 70), width=1)
    
    draw.text((sx + 20, sy + 20), "Nour.AI Workspaces", font=FONT_UI_BOLD, fill=TEXT_WHITE)
    draw.text((sx + 20, sy + 44), "Enterprise Django Conversational Hub", font=FONT_UI_TINY, fill=TEXT_MUTED)
    
    # Active Sessions
    sessions = [
        ("Prompt Template Decoupling", "Active Session • Django DRF", EMERALD, True),
        ("Vector Similarity Cosine Search", "RAG Grounded • 70% Token Cut", CYAN, False),
        ("SSE Real-Time Stream Engine", "Latency: 118ms to first token", AMBER, False),
        ("Document Parsing Pipeline", "Clean Chunking & Metadata", PURPLE, False),
    ]
    
    s_y = sy + 75
    for stitle, ssub, scol, is_act in sessions:
        bg = (28, 38, 58) if is_act else (20, 26, 40)
        border = scol if is_act else (35, 45, 65)
        draw.rounded_rectangle([sx + 14, s_y, sx + sw - 14, s_y + 64], radius=8, fill=bg, outline=border, width=1)
        draw.ellipse([sx + 26, s_y + 18, sx + 34, s_y + 26], fill=scol)
        draw.text((sx + 44, s_y + 12), stitle, font=FONT_UI_SEMIBOLD, fill=TEXT_WHITE)
        draw.text((sx + 44, s_y + 36), ssub, font=FONT_UI_TINY, fill=TEXT_MUTED)
        s_y += 76
        
    # Knowledge stats box at bottom of sidebar
    draw.rounded_rectangle([sx + 14, sy + sh - 110, sx + sw - 14, sy + sh - 16], radius=8, fill=(12, 16, 26), outline=(40, 50, 75), width=1)
    draw.text((sx + 26, sy + sh - 98), "GROUNDED KNOWLEDGE BASE", font=FONT_UI_TINY, fill=CYAN)
    draw.text((sx + 26, sy + sh - 76), "12,450 Domain Chunks Indexed", font=FONT_UI_SMALL, fill=TEXT_WHITE)
    draw.text((sx + 26, sy + sh - 54), "Zero Hallucination Guard Active", font=FONT_UI_TINY, fill=EMERALD)
    
    # Right Main Chat Area
    mx = sx + sw + 20
    mw = W - 54 - mx
    mh = 520
    draw.rounded_rectangle([mx, sy, mx + mw, sy + mh], radius=12, fill=BG_CARD, outline=(38, 48, 70), width=1)
    
    # User message bubble
    ux, uy = mx + 160, sy + 30
    uw, uh = mw - 190, 70
    draw.rounded_rectangle([ux, uy, ux + uw, uy + uh], radius=12, fill=(35, 50, 80), outline=(50, 70, 110), width=1)
    draw.text((ux + 20, uy + 14), "Asma, how does Nour.AI prevent prompt drift in Django endpoints?", font=FONT_UI_SEMIBOLD, fill=TEXT_WHITE)
    draw.text((ux + 20, uy + 40), "User Inquiry • Client App Webhook • Session #9814", font=FONT_UI_TINY, fill=TEXT_MUTED)
    
    # Assistant response card
    ax, ay = mx + 30, uy + uh + 24
    aw, ah = mw - 60, 310
    draw.rounded_rectangle([ax, ay, ax + aw, ay + ah], radius=12, fill=(16, 22, 34), outline=EMERALD, width=1)
    
    # Assistant badge
    draw.rounded_rectangle([ax + 20, ay + 16, ax + 140, ay + 44], radius=6, fill=EMERALD_BG, outline=EMERALD, width=1)
    draw.text((ax + 32, ay + 22), "Nour.AI Assistant", font=FONT_UI_SEMIBOLD, fill=TEXT_WHITE)
    draw.text((ax + 155, ay + 24), "Grounded in docs/django_rag_architecture.md", font=FONT_UI_TINY, fill=CYAN)
    
    resp_text = (
        "In Nour.AI, prompt engineering is decoupled from Django views using dedicated\n"
        "immutable system templates with strict Pydantic JSON schema boundaries:\n\n"
        "1. Dynamic Context Retrieval: Vector cosine similarity extracts only top-3 verified chunks.\n"
        "2. Strict Schema Contract: Responses must validate against ResponseSchema before dispatch.\n"
        "3. Real-Time Streaming: Outputs stream via Server-Sent Events (SSE) with < 120ms latency."
    )
    draw.text((ax + 20, ay + 56), resp_text, font=FONT_UI_REGULAR, fill=TEXT_WHITE)
    
    # Code snippet block inside response
    cd_x, cd_y = ax + 20, ay + 175
    cd_w, cd_h = aw - 40, 110
    draw.rounded_rectangle([cd_x, cd_y, cd_x + cd_w, cd_y + cd_h], radius=8, fill=(10, 12, 18), outline=(35, 45, 65), width=1)
    
    code_lines = [
        ("# Nour.AI Architectural Pattern in Django REST Framework:", (120, 130, 150)),
        ("class NourChatStreamView(APIView):", (255, 120, 180)),
        ("    def post(self, request):", (100, 200, 255)),
        ("        chunks = RAGRetriever.query_cosine(request.data['prompt'], top_k=3)", TEXT_WHITE),
        ("        return StreamingHttpResponse(llm.stream_sse(chunks), content_type='text/event-stream')", EMERALD),
    ]
    c_y = cd_y + 12
    for cline, ccol in code_lines:
        draw.text((cd_x + 16, c_y), cline, font=FONT_CODE_SM, fill=ccol)
        c_y += 18
        
    # Bottom input bar
    bx, by = mx + 30, sy + mh - 60
    bw, bh = mw - 60, 44
    draw.rounded_rectangle([bx, by, bx + bw, by + bh], radius=8, fill=(20, 28, 44), outline=(45, 58, 85), width=1)
    draw.text((bx + 20, by + 12), "Ask Nour.AI anything about architecture, RAG, or code...", font=FONT_UI_REGULAR, fill=TEXT_MUTED)
    
    # Send button
    draw.rounded_rectangle([bx + bw - 100, by + 6, bx + bw - 8, by + bh - 6], radius=6, fill=EMERALD)
    draw.text((bx + bw - 78, by + 12), "Send →", font=FONT_UI_SEMIBOLD, fill=(10, 20, 15))
    
    img.save(os.path.join(OUTPUT_DIR, "nour-ai.png"), quality=95)
    print("Saved nour-ai.png")


# -------------------------------------------------------------
# 3. DAFTAR Offline-First PWA Mockup
# -------------------------------------------------------------
def generate_daftar():
    img = Image.new("RGB", (W, H), BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_window_frame(draw, "daftar-gaza.pwa/pos-ledger", "● Offline Ready (100% Local IndexedDB)")
    
    cx, cy = 54, 102
    cw, ch = 680, 520
    draw.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=12, fill=BG_CARD, outline=(38, 48, 70), width=1)
    
    # Merchant Header
    draw.text((cx + 24, cy + 20), "دَفْتَر (DAFTAR) — Gaza Retail Ledger POS", font=FONT_UI_BOLD, fill=TEXT_WHITE)
    draw.text((cx + 24, cy + 46), "Offline-First Next.js 14 PWA with IndexedDB Local Storage & WhatsApp Sync", font=FONT_UI_SMALL, fill=AMBER)
    
    # Quick Action Buttons
    btn_labels = ["+ New Customer", "+ Record Debt (دين)", "✓ Settle Payment (سداد)", "🔄 Sync Queue (0 pending)"]
    bx = cx + 24
    for bl in btn_labels:
        bw = 145
        draw.rounded_rectangle([bx, cy + 75, bx + bw, cy + 105], radius=6, fill=(28, 38, 58), outline=AMBER if "Sync" in bl else (45, 60, 90), width=1)
        draw.text((bx + 10, cy + 82), bl, font=FONT_UI_TINY, fill=TEXT_WHITE)
        bx += bw + 12
        
    # Customer Ledger Table
    ty = cy + 125
    draw.rounded_rectangle([cx + 24, ty, cx + cw - 24, cy + ch - 24], radius=8, fill=(16, 22, 34), outline=(35, 45, 65), width=1)
    
    # Table Header
    draw.rectangle([cx + 24, ty, cx + cw - 24, ty + 36], fill=(22, 30, 48))
    headers = [("Customer / العميل", 36), ("Phone / هاتف", 210), ("Balance / الرصيد", 360), ("Status / الحالة", 480)]
    for hname, hpos in headers:
        draw.text((cx + hpos, ty + 10), hname, font=FONT_UI_TINY, fill=TEXT_MUTED)
        
    # Table Rows
    rows = [
        ("Abu Ahmed (أبو أحمد)", "+970-59-912-3456", "42.50 ₪", "PENDING", RED),
        ("Mahmoud Al-Sayed (محمود السيد)", "+970-59-881-2244", "0.00 ₪", "SETTLED", EMERALD),
        ("Um Omar (أم عمر)", "+970-59-714-9988", "115.00 ₪", "DUE TODAY", AMBER),
        ("Khaled Abu Nada (خالد أبو ندى)", "+970-59-332-1100", "87.00 ₪", "PARTIAL", CYAN),
        ("Ibrahim Mansour (إبراهيم منصور)", "+970-59-554-7711", "0.00 ₪", "SETTLED", EMERALD),
    ]
    
    ry = ty + 46
    for cname, cphone, cbal, cstat, ccol in rows:
        draw.line([(cx + 24, ry + 42), (cx + cw - 24, ry + 42)], fill=(28, 36, 54), width=1)
        draw.text((cx + 36, ry + 10), cname, font=FONT_UI_SMALL, fill=TEXT_WHITE)
        draw.text((cx + 210, ry + 10), cphone, font=FONT_CODE_SM, fill=TEXT_MUTED)
        draw.text((cx + 360, ry + 10), cbal, font=FONT_UI_SEMIBOLD, fill=ccol)
        
        # Status pill
        draw.rounded_rectangle([cx + 480, ry + 6, cx + 570, ry + 32], radius=4, fill=(14, 20, 32), outline=ccol, width=1)
        draw.text((cx + 494, ry + 11), cstat, font=FONT_UI_TINY, fill=ccol)
        
        ry += 52
        
    # Right Column: Realistic 58mm Thermal Receipt Preview
    rx = cx + cw + 24
    rw = W - 54 - rx
    rh = 520
    draw.rounded_rectangle([rx, cy, rx + rw, cy + rh], radius=12, fill=(245, 245, 240), outline=(200, 200, 190), width=2)
    
    # Thermal receipt text on realistic paper
    draw.text((rx + 60, cy + 24), "دَفْتَر — متجر الأمل", font=FONT_UI_BOLD, fill=(20, 20, 20))
    draw.text((rx + 70, cy + 54), "Gaza Retail Ledger", font=FONT_UI_TINY, fill=(80, 80, 80))
    draw.text((rx + 30, cy + 76), "--------------------------------", font=FONT_CODE, fill=(60, 60, 60))
    
    r_items = [
        ("Date / التاريخ:", "2026-11-20 14:32"),
        ("Receipt #:", "RCPT-GAZA-8912"),
        ("Customer:", "Abu Ahmed (أبو أحمد)"),
        ("--------------------------------", ""),
        ("1x Flour 25kg (طحين)", "32.00 ₪"),
        ("2x Cooking Oil (زيت)", "10.50 ₪"),
        ("--------------------------------", ""),
        ("Total Debt (إجمالي الدين):", "42.50 ₪"),
        ("Previous Balance:", "0.00 ₪"),
        ("New Balance Due:", "42.50 ₪"),
    ]
    
    riy = cy + 96
    for k, v in r_items:
        if "---" in k:
            draw.text((rx + 30, riy), "--------------------------------", font=FONT_CODE, fill=(60, 60, 60))
        else:
            draw.text((rx + 30, riy), k, font=FONT_UI_TINY, fill=(30, 30, 30))
            draw.text((rx + 220, riy), v, font=FONT_UI_TINY, fill=(10, 10, 10))
        riy += 22
        
    # Simulated Thermal Barcode
    draw.text((rx + 30, riy + 10), "--------------------------------", font=FONT_CODE, fill=(60, 60, 60))
    bar_y = riy + 30
    for bx_bar in range(rx + 40, rx + 320, 4):
        w_b = 2 if (bx_bar % 6 == 0) else 1
        draw.line([(bx_bar, bar_y), (bx_bar, bar_y + 40)], fill=(20, 20, 20), width=w_b)
        
    draw.text((rx + 80, bar_y + 48), "* VERIFIED BY DAFTAR POS *", font=FONT_UI_TINY, fill=(50, 50, 50))
    
    # WhatsApp Share Button below receipt
    wb_y = cy + rh - 60
    draw.rounded_rectangle([rx + 24, wb_y, rx + rw - 24, wb_y + 44], radius=8, fill=(37, 211, 102))
    draw.text((rx + 55, wb_y + 12), "📱 Send WhatsApp Statement", font=FONT_UI_SEMIBOLD, fill=(10, 30, 15))
    
    img.save(os.path.join(OUTPUT_DIR, "daftar-gaza.png"), quality=95)
    print("Saved daftar-gaza.png")


# -------------------------------------------------------------
# 4. Fatoorah AI (Saudi ZATCA SaaS Console) Mockup
# -------------------------------------------------------------
def generate_fatoorah_ai():
    img = Image.new("RGB", (W, H), BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_window_frame(draw, "fatoorah-ai.internal/zatca-phase2/validator", "● ZATCA Phase-2 Validated")
    
    # Left: Invoice Scanner & OCR Bounding Boxes
    cx, cy = 54, 102
    cw, ch = 540, 520
    draw.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=12, fill=BG_CARD, outline=(38, 48, 70), width=1)
    draw.text((cx + 24, cy + 20), "B2B Tax Invoice OCR Intake", font=FONT_UI_BOLD, fill=TEXT_WHITE)
    draw.text((cx + 24, cy + 46), "Computer vision OCR with automated bounding box segmentation", font=FONT_UI_SMALL, fill=CYAN)
    
    # Scanned invoice representation
    ix, iy = cx + 24, cy + 80
    iw, ih = cw - 48, ch - 104
    draw.rounded_rectangle([ix, iy, ix + iw, iy + ih], radius=8, fill=(248, 249, 250), outline=(210, 215, 220), width=1)
    
    # Invoice content with OCR green bounding boxes
    draw.text((ix + 20, iy + 20), "فاتورة ضريبية / TAX INVOICE", font=FONT_UI_BOLD, fill=(20, 24, 30))
    draw.text((ix + 20, iy + 48), "Saudi Al-Riyadh Supplies Co. Ltd.", font=FONT_UI_SMALL, fill=(60, 70, 85))
    
    # Box 1: Tax Number
    draw.rounded_rectangle([ix + 20, iy + 76, ix + 360, iy + 108], radius=4, outline=EMERALD, width=2)
    draw.rectangle([ix + 20, iy + 76, ix + 70, iy + 92], fill=EMERALD)
    draw.text((ix + 24, iy + 78), "OCR:TIN", font=FONT_UI_TINY, fill=TEXT_WHITE)
    draw.text((ix + 80, iy + 82), "TIN: 300123456789003 (Verified)", font=FONT_CODE_BOLD, fill=(15, 23, 42))
    
    # Box 2: Subtotal
    draw.rounded_rectangle([ix + 20, iy + 124, ix + 280, iy + 160], radius=4, outline=EMERALD, width=2)
    draw.rectangle([ix + 20, iy + 124, ix + 85, iy + 140], fill=EMERALD)
    draw.text((ix + 24, iy + 126), "OCR:SUBTOTAL", font=FONT_UI_TINY, fill=TEXT_WHITE)
    draw.text((ix + 95, iy + 132), "Subtotal: 1,450.00 SAR", font=FONT_UI_SEMIBOLD, fill=(15, 23, 42))
    
    # Box 3: 15% VAT
    draw.rounded_rectangle([ix + 20, iy + 176, ix + 280, iy + 212], radius=4, outline=EMERALD, width=2)
    draw.rectangle([ix + 20, iy + 176, ix + 75, iy + 192], fill=EMERALD)
    draw.text((ix + 24, iy + 178), "OCR:VAT15", font=FONT_UI_TINY, fill=TEXT_WHITE)
    draw.text((ix + 85, iy + 184), "15% VAT: 217.50 SAR", font=FONT_UI_SEMIBOLD, fill=(15, 23, 42))
    
    # Box 4: Total
    draw.rounded_rectangle([ix + 20, iy + 228, ix + 320, iy + 268], radius=4, outline=CYAN, width=2)
    draw.rectangle([ix + 20, iy + 228, ix + 75, iy + 244], fill=CYAN)
    draw.text((ix + 24, iy + 230), "OCR:TOTAL", font=FONT_UI_TINY, fill=TEXT_WHITE)
    draw.text((ix + 85, iy + 236), "Total Due: 1,667.50 SAR", font=FONT_UI_BOLD, fill=(15, 23, 42))
    
    # Right Column: Automated ZATCA Validation Engine
    rx = cx + cw + 24
    rw = W - 54 - rx
    rh = 520
    draw.rounded_rectangle([rx, cy, rx + rw, cy + rh], radius=12, fill=(16, 22, 34), outline=(38, 48, 70), width=1)
    draw.text((rx + 24, cy + 20), "ZATCA Compliance Ruleset Engine", font=FONT_UI_BOLD, fill=TEXT_WHITE)
    draw.text((rx + 24, cy + 46), "Autonomous verification against Saudi GAZT / ZATCA Phase-2", font=FONT_UI_TINY, fill=EMERALD)
    
    checks = [
        ("1. Mathematical VAT Exactness", "1,450.00 SAR × 0.15 = 217.50 SAR (MATCH)", EMERALD),
        ("2. 15-Digit Saudi Tax ID Verification", "Format validated with Luhn check algorithm", EMERALD),
        ("3. Phase-2 QR Code Verification", "Base64 TLV parsed: Merchant, TIN, Timestamp", CYAN),
        ("4. Cryptographic Invoice Stamp", "ECDSA SHA-256 digital signature verified", PURPLE),
        ("5. UiPath RPA ERP Integration", "Automated entry to SAP / Oracle ERP in < 25s", AMBER),
    ]
    
    cky = cy + 85
    for ctitle, csub, ccol in checks:
        draw.rounded_rectangle([rx + 24, cky, rx + rw - 24, cky + 64], radius=8, fill=(24, 32, 48), outline=ccol, width=1)
        draw.ellipse([rx + 36, cky + 24, rx + 48, cky + 36], fill=ccol)
        draw.text((rx + 40, cky + 23), "✓", font=FONT_UI_SMALL, fill=(10, 20, 15))
        draw.text((rx + 62, cky + 12), ctitle, font=FONT_UI_SEMIBOLD, fill=TEXT_WHITE)
        draw.text((rx + 62, cky + 36), csub, font=FONT_UI_TINY, fill=TEXT_MUTED)
        cky += 76
        
    # Bottom Dispatch Status Card
    draw.rounded_rectangle([rx + 24, cy + rh - 64, rx + rw - 24, cy + rh - 18], radius=8, fill=(6, 78, 59), outline=EMERALD, width=1)
    draw.text((rx + 40, cy + rh - 48), "● STATUS: APPROVED FOR ZATCA CLEARANCE (0 VIOLATIONS)", font=FONT_UI_SEMIBOLD, fill=TEXT_WHITE)
    
    img.save(os.path.join(OUTPUT_DIR, "fatoorah-ai.png"), quality=95)
    print("Saved fatoorah-ai.png")


# -------------------------------------------------------------
# 5. n8n AI Sales Agent Workflow Mockup
# -------------------------------------------------------------
def generate_n8n():
    img = Image.new("RGB", (W, H), BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_window_frame(draw, "n8n.internal/workflow/autonomous-ai-sales-agent", "● Active n8n Flow (LangChain)")
    
    # Workflow Canvas Area
    cx, cy = 54, 102
    cw, ch = W - 108, 520
    draw.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=12, fill=(14, 18, 28), outline=(38, 48, 70), width=1)
    
    # Subtle canvas grid dots
    for x in range(cx + 20, cx + cw - 20, 24):
        for y in range(cy + 20, cy + ch - 20, 24):
            draw.point((x, y), fill=(30, 38, 56))
            
    # Workflow Header Info
    draw.text((cx + 24, cy + 20), "Autonomous AI Sales Assistant Workflow", font=FONT_UI_BOLD, fill=TEXT_WHITE)
    draw.text((cx + 24, cy + 46), "LangChain ReAct Agent with OpenAI dynamic PostgreSQL tool invocation", font=FONT_UI_SMALL, fill=CYAN)
    
    # 5 Major Workflow Nodes
    wnodes = [
        ("1. Webhook Trigger", "Inbound Customer Chat", (239, 68, 68), "Trigger"),
        ("2. LangChain Agent", "Multi-Step Intent Decoupler", (16, 185, 129), "Agent"),
        ("3. OpenAI Model", "GPT-4o Function Calling", (6, 182, 212), "LLM"),
        ("4. Postgres SQL Tool", "Read-Only Inventory Query", (245, 158, 11), "Tool"),
        ("5. Qualified Lead Router", "CRM & Slack Alert Dispatch", (168, 85, 247), "Action"),
    ]
    
    nw = 190
    nh = 120
    start_x = cx + 36
    spacing_x = 220
    node_y = cy + 160
    
    for i, (wtitle, wsub, wcol, wtype) in enumerate(wnodes):
        nx = start_x + i * spacing_x
        
        # Connecting line to next node
        if i < len(wnodes) - 1:
            next_nx = start_x + (i + 1) * spacing_x
            draw.line([(nx + nw, node_y + nh // 2), (next_nx, node_y + nh // 2)], fill=(70, 85, 120), width=3)
            # Glowing pulse on wire
            pulse_x = nx + nw + 15
            draw.ellipse([pulse_x - 5, node_y + nh // 2 - 5, pulse_x + 5, node_y + nh // 2 + 5], fill=wcol)
            
        # Node Box
        draw.rounded_rectangle([nx, node_y, nx + nw, node_y + nh], radius=10, fill=(24, 32, 48), outline=wcol, width=2)
        # Type Badge
        draw.rounded_rectangle([nx + 12, node_y + 12, nx + 70, node_y + 32], radius=4, fill=(16, 22, 34), outline=wcol, width=1)
        draw.text((nx + 18, node_y + 16), wtype, font=FONT_UI_TINY, fill=wcol)
        
        # Node Titles
        draw.text((nx + 12, node_y + 44), wtitle, font=FONT_UI_SEMIBOLD, fill=TEXT_WHITE)
        draw.text((nx + 12, node_y + 70), wsub, font=FONT_UI_TINY, fill=TEXT_MUTED)
        
        # Exec count
        draw.text((nx + 12, node_y + 94), "● 100% Success (2.1s)", font=FONT_UI_TINY, fill=EMERALD)
        
    # Execution telemetry card at bottom
    tx, ty = cx + 36, cy + 340
    tw, th = cw - 72, 140
    draw.rounded_rectangle([tx, ty, tx + tw, ty + th], radius=10, fill=(18, 24, 38), outline=(40, 52, 78), width=1)
    draw.text((tx + 20, ty + 16), "LIVE EXECUTION TRACE LOG (n8n Engine)", font=FONT_CODE_BOLD, fill=EMERALD)
    
    n8n_logs = [
        ("[09:12:10] Executing Node [LangChain Agent]: Intent categorized as 'Pricing & High-Volume Inquiry'", TEXT_WHITE),
        ("[09:12:11] Invoking Tool [Postgres SQL Tool]: Querying SELECT tier, price, stock FROM enterprise_tiers WHERE min_seats >= 50", (140, 200, 255)),
        ("[09:12:11] Database returned: 1 row (Tier: Gold Enterprise, SLA: 99.99%, Price: Quote Required)", EMERALD),
        ("[09:12:12] Agent formulated deterministic response; routed lead to Sales Rep Slack channel #vip-leads", CYAN),
    ]
    
    t_y = ty + 46
    for tline, tcol in n8n_logs:
        draw.text((tx + 20, t_y), tline, font=FONT_CODE_SM, fill=tcol)
        t_y += 22
        
    img.save(os.path.join(OUTPUT_DIR, "n8n-sales-agent.png"), quality=95)
    print("Saved n8n-sales-agent.png")


# -------------------------------------------------------------
# 6. Smart Diabetes Risk Assessment & Medical OCR Mockup
# -------------------------------------------------------------
def generate_diabetes():
    img = Image.new("RGB", (W, H), BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_window_frame(draw, "med-ai.internal/clinical-decision-support", "● SMOTE Balanced (91.2% Recall)")
    
    # 3 Column Diagnostic Workspace
    cx, cy = 54, 102
    cw, ch = 350, 520
    
    # Column 1: Medical Device Photo OCR Intake
    draw.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=12, fill=BG_CARD, outline=(38, 48, 70), width=1)
    draw.text((cx + 20, cy + 20), "1. Glucose Meter OCR", font=FONT_UI_BOLD, fill=TEXT_WHITE)
    draw.text((cx + 20, cy + 46), "EasyOCR instant reading from camera photos", font=FONT_UI_TINY, fill=CYAN)
    
    # Glucometer device graphic
    gx, gy = cx + 30, cy + 85
    gw, gh = cw - 60, 260
    draw.rounded_rectangle([gx, gy, gx + gw, gy + gh], radius=24, fill=(35, 45, 65), outline=(70, 85, 115), width=2)
    
    # LCD Screen on meter
    lx, ly = gx + 25, gy + 35
    lw, lh = gw - 50, 140
    draw.rounded_rectangle([lx, ly, lx + lw, ly + lh], radius=10, fill=(185, 215, 195), outline=(130, 160, 140), width=2)
    draw.text((lx + 20, ly + 25), "142", font=ImageFont.truetype("C:/Windows/Fonts/consolab.ttf", 52), fill=(15, 35, 20))
    draw.text((lx + 130, ly + 65), "mg/dL", font=FONT_UI_BOLD, fill=(25, 45, 30))
    draw.text((lx + 20, ly + 95), "FASTING GLUCOSE", font=FONT_UI_TINY, fill=(40, 60, 45))
    
    # OCR Bounding Box overlay
    draw.rounded_rectangle([lx - 4, ly - 4, lx + lw + 4, ly + lh + 4], radius=12, outline=EMERALD, width=2)
    draw.rectangle([lx - 4, ly - 20, lx + 120, ly - 4], fill=EMERALD)
    draw.text((lx + 4, ly - 18), "EasyOCR: 99.4% CONF", font=FONT_UI_TINY, fill=(10, 25, 15))
    
    draw.text((cx + 30, cy + 365), "Extracted Metrics:", font=FONT_UI_SEMIBOLD, fill=TEXT_WHITE)
    draw.text((cx + 30, cy + 395), "• Blood Glucose: 142 mg/dL", font=FONT_UI_SMALL, fill=EMERALD)
    draw.text((cx + 30, cy + 420), "• Patient Age: 48 yrs", font=FONT_UI_SMALL, fill=TEXT_MUTED)
    draw.text((cx + 30, cy + 445), "• BMI Index: 29.4 (Overweight)", font=FONT_UI_SMALL, fill=TEXT_MUTED)
    draw.text((cx + 30, cy + 470), "• Blood Pressure: 138/85 mmHg", font=FONT_UI_SMALL, fill=TEXT_MUTED)
    
    # Column 2: Random Forest Ensemble Model Metrics
    cx2 = cx + cw + 18
    cw2 = 360
    draw.rounded_rectangle([cx2, cy, cx2 + cw2, cy + ch], radius=12, fill=BG_CARD, outline=(38, 48, 70), width=1)
    draw.text((cx2 + 20, cy + 20), "2. ML Model Performance", font=FONT_UI_BOLD, fill=TEXT_WHITE)
    draw.text((cx2 + 20, cy + 46), "Random Forest Classifier + SMOTE Balancing", font=FONT_UI_TINY, fill=AMBER)
    
    # Metric Bars
    mbars = [
        ("Model Recall (Sensitivity)", 91, EMERALD),
        ("ROC-AUC Score", 89, CYAN),
        ("Precision Metric", 87, PURPLE),
        ("F1-Harmonic Score", 88, AMBER),
    ]
    
    m_y = cy + 90
    for mname, mval, mcol in mbars:
        draw.text((cx2 + 20, m_y), mname, font=FONT_UI_SMALL, fill=TEXT_WHITE)
        draw.text((cx2 + cw2 - 60, m_y), f"{mval}%", font=FONT_UI_SEMIBOLD, fill=mcol)
        # Bar track
        draw.rounded_rectangle([cx2 + 20, m_y + 24, cx2 + cw2 - 20, m_y + 36], radius=6, fill=(18, 24, 36))
        # Fill
        fill_w = int((cw2 - 40) * (mval / 100))
        draw.rounded_rectangle([cx2 + 20, m_y + 24, cx2 + 20 + fill_w, m_y + 36], radius=6, fill=mcol)
        m_y += 62
        
    # Feature Importance mini-chart
    draw.text((cx2 + 20, m_y + 10), "Top Predictive Features (Gini Importance):", font=FONT_UI_SMALL, fill=TEXT_WHITE)
    feats = [("Glucose Level", 0.38), ("BMI Score", 0.24), ("Patient Age", 0.18), ("Insulin Resistance", 0.12)]
    fy = m_y + 38
    for fname, fval in feats:
        draw.text((cx2 + 20, fy), fname, font=FONT_UI_TINY, fill=TEXT_MUTED)
        fw = int(140 * fval / 0.4)
        draw.rectangle([cx2 + 160, fy + 2, cx2 + 160 + fw, fy + 12], fill=CYAN)
        draw.text((cx2 + 160 + fw + 8, fy), f"{int(fval*100)}%", font=FONT_UI_TINY, fill=TEXT_WHITE)
        fy += 24
        
    # Column 3: Clinical Diagnostic Decision Report
    cx3 = cx2 + cw2 + 18
    cw3 = W - 54 - cx3
    draw.rounded_rectangle([cx3, cy, cx3 + cw3, cy + ch], radius=12, fill=BG_CARD, outline=(38, 48, 70), width=1)
    draw.text((cx3 + 20, cy + 20), "3. Clinical Report", font=FONT_UI_BOLD, fill=TEXT_WHITE)
    draw.text((cx3 + 20, cy + 46), "Automated PDF generator via ReportLab", font=FONT_UI_TINY, fill=EMERALD)
    
    # Risk Badge
    draw.rounded_rectangle([cx3 + 20, cy + 85, cx3 + cw3 - 20, cy + 180], radius=10, fill=(45, 30, 20), outline=AMBER, width=2)
    draw.text((cx3 + 36, cy + 100), "DIAGNOSTIC TRIAGE:", font=FONT_UI_TINY, fill=AMBER)
    draw.text((cx3 + 36, cy + 122), "MODERATE RISK", font=FONT_UI_BOLD_LG, fill=(255, 180, 50))
    draw.text((cx3 + 36, cy + 154), "Predicted Probability: 78.4%", font=FONT_UI_SEMIBOLD, fill=TEXT_WHITE)
    
    # Recommendations checklist
    draw.text((cx3 + 20, cy + 200), "Automated Clinical Protocol:", font=FONT_UI_SEMIBOLD, fill=TEXT_WHITE)
    recs = [
        ("✓ Recommend HbA1c Lab Panel", EMERALD),
        ("✓ Dietary Lifestyle Counseling", EMERALD),
        ("✓ 3-Month Follow-Up Intake", CYAN),
        ("✓ Automated Physician PDF Export", PURPLE),
    ]
    ry = cy + 230
    for rtext, rcol in recs:
        draw.text((cx3 + 24, ry), rtext, font=FONT_UI_SMALL, fill=rcol)
        ry += 32
        
    # PDF Download Button
    pdf_y = cy + ch - 64
    draw.rounded_rectangle([cx3 + 20, pdf_y, cx3 + cw3 - 20, pdf_y + 44], radius=8, fill=EMERALD)
    draw.text((cx3 + 45, pdf_y + 12), "📄 Export Multi-Page Clinical PDF", font=FONT_UI_SEMIBOLD, fill=(10, 25, 15))
    
    img.save(os.path.join(OUTPUT_DIR, "diabetes-prediction.png"), quality=95)
    print("Saved diabetes-prediction.png")


if __name__ == "__main__":
    generate_ai_security_agent()
    generate_nour_ai()
    generate_daftar()
    generate_fatoorah_ai()
    generate_n8n()
    generate_diabetes()
    print("All 6 high-resolution project mockups successfully generated!")
