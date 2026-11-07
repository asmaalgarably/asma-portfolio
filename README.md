# Asma Al-Garably — Personal Developer Portfolio & Serverless RAG

> High-caliber personal developer portfolio for **Asma Al-Garably (أسماء الغرابلي)**, AI Integration Engineer & Django Developer, featuring an integrated, zero-cost, serverless vector RAG chatbot assistant.

---

## 🌟 Executive Overview

This portfolio is engineered specifically for technical recruiters, engineering managers, and AI leads. Rather than a generic resume page or a superficial AI wrapper, it combines:

1. **Engineer-First Editorial Aesthetic:** Minimalist slate/neutral design system, crisp JetBrains Mono accents, responsive layout, dark/light theme switching, and zero cheesy neon or sci-fi clichés.
2. **Deep-Dive Engineering Case Studies:** Full architectural breakdowns for **Nour.AI** (Django + RAG + SSE streaming), **Fatoorah AI** (Saudi ZATCA 15% VAT validation + OpenCV/Tesseract OCR + UiPath RPA), **n8n Autonomous Sales Agent**, and **LangChain Tool-Use Reasoning Agents**.
3. **Serverless Vector RAG Engine:** A 100% self-contained, client-side vector search and grounded synthesis engine running directly in modern web browsers without requiring a dedicated Python server or monthly hosting fees.
4. **Transparent RAG Provenance:** The chatbot provides real-time verification feedback to recruiters—showing retrieved source chunks, confidence percentages, latency metrics (< 15ms), and a raw prompt inspector to demonstrate true RAG execution.

---

## 🏗️ Architecture & Technology Stack

### Front-End & Presentation
- **Semantic HTML5 & Modern CSS3:** Pure CSS variables with adaptive dark and light color systems, fluid typography, and accessible interactive dialogs.
- **Modern JavaScript (ES6+):** Zero third-party runtime library dependencies. Lightweight, fast, and completely auditable.

### Serverless Vector RAG Pipeline
- **Knowledge Base (`data/knowledge_base/*.md`):** 7 comprehensive markdown documents covering Asma's bio, education at Al-Aqsa University, role at BasiraLens, Gaza tech mentorship, key projects, and tech stack.
- **Sparse Dense Normalized Vector Space (`data/knowledge_base/index.json`):** Pre-indexed vocabulary with smoothed Inverse Document Frequency ($IDF$) weights and $L2$-normalized chunk vectors.
- **Cosine Similarity Engine (`js/rag-engine.js`):**
  $$\text{Cosine Similarity}(q, c) = \frac{q \cdot c}{\|q\|_2 \|c\|_2}$$
  Calculates vector dot products in under **15 milliseconds** directly inside the browser's JavaScript engine.
- **Context-Augmented Grounded Synthesizer:** Deterministic answer synthesis strictly grounded in retrieved chunks, eliminating hallucinations.
- **Recruiter RAG Proof:** Expandable provenance drawer displaying matched chunk IDs, source filenames, cosine similarity scores, and the exact injected prompt.

---

## 📂 Repository Structure

```
asma-portfolio/
├── index.html                   # Main portfolio single-page application
├── package.json                 # Project scripts and test commands
├── README.md                    # Comprehensive documentation
├── .gitignore                   # Git ignore patterns
│
├── css/
│   ├── main.css                 # Design tokens, variables, typography, buttons
│   ├── portfolio.css            # Hero, case studies, timeline, skills, modal
│   └── chatbot.css              # Floating launcher, drawer, RAG provenance cards
│
├── js/
│   ├── app.js                   # Theme switcher, filters, case study modal, contact
│   ├── chatbot-ui.js            # Chatbot drawer controller, quick chips, message rendering
│   ├── data-service.js          # Structured portfolio & case study metadata repository
│   └── rag-engine.js            # In-browser Vector RAG Engine (math, retrieval, synthesis)
│
├── data/
│   └── knowledge_base/
│       ├── bio.md               # Asma's background, BasiraLens role, Al-Aqsa University
│       ├── nour_ai.md           # Nour.AI Django conversational RAG case study
│       ├── fatoorah_ai.md       # Fatoorah AI Saudi ZATCA VAT & UiPath RPA case study
│       ├── n8n_sales_agent.md   # Autonomous sales agent pipeline with n8n & PostgreSQL
│       ├── langchain_agents.md  # Multi-step reasoning agents with LangChain ReAct loop
│       ├── skills_tech_stack.md # Categorized skills and technical competencies
│       ├── contact_mentorship.md# Contact channels, availability, and Gaza mentorship
│       └── index.json           # Pre-indexed normalized vector database (39 chunks)
│
├── scripts/
│   ├── build_rag_index.py       # Python pipeline: chunking, TF-IDF, vector normalization
│   └── test_rag.py              # Python CLI test suite validating retrieval and math
│
└── tests/
    ├── rag_engine.test.js       # Node.js test suite for JS cosine similarity & edge cases
    └── e2e_smoke_test.py        # End-to-end ephemeral HTTP server and asset smoke test
```

---

## 🚀 Quick Start: Running Locally

### Option 1: Using Python (Recommended)
From the project root directory, run:
```bash
python -m http.server 8000
```
Then open your web browser at:
```
http://localhost:8000
```

### Option 2: Using Node.js / NPX
```bash
npx serve .
```

### Option 3: Direct File Access
Because the codebase is built with standard web technologies and JSON data fetching, you can serve it with any static web host, GitHub Pages, Netlify, or local web server.

---

## 🧪 Testing & Verification

The codebase includes comprehensive automated tests covering mathematical correctness, semantic retrieval accuracy, edge cases, and asset delivery:

### 1. Run All Tests
```bash
npm test
```
Or execute each test suite individually:

### 2. Node.js RAG Engine Unit Tests
Validates tokenization, stopword removal, cosine similarity vector math, semantic retrieval, and edge cases (empty and off-topic queries):
```bash
node tests/rag_engine.test.js
```

### 3. Python Semantic Retrieval Benchmark
Tests cosine similarity retrieval against real query prompts and validates confidence thresholds:
```bash
python scripts/test_rag.py
```

### 4. End-to-End HTTP Smoke Test
Starts an ephemeral HTTP test server, validates all 16 endpoints and static assets (`index.html`, styles, scripts, knowledge base files, `index.json`), and ensures HTTP 200 responses:
```bash
python tests/e2e_smoke_test.py
```

---

## 🔄 Rebuilding the Knowledge Base Index

Whenever you update or add markdown files in `data/knowledge_base/`:
```bash
python scripts/build_rag_index.py
```
This script will:
1. Scan all `.md` files in `data/knowledge_base/`.
2. Extract semantic sections, headers, and metadata.
3. Compute vocabulary document frequencies and smoothed $IDF$ weights.
4. Calculate $L2$-normalized TF-IDF vectors for all chunks.
5. Export the updated `index.json` for client-side instant retrieval.

---

## 💡 Verified Engineer Details

- **Name:** Asma Al-Garably (أسماء الغرابلي)
- **Title:** AI Integration Engineer & Django Developer
- **Alma Mater:** Al-Aqsa University — B.Sc. in Computer Science with AI/ML Specialization
- **Experience:** AI Integration Engineer & Django Developer at **BasiraLens**
- **Mentorship:** Technical Mentor in **Gaza Tech Mentorship programs**
- **GitHub:** [https://github.com/asmaalgarably](https://github.com/asmaalgarably)
- **LinkedIn:** [https://www.linkedin.com/in/asma-algarably](https://www.linkedin.com/in/asma-algarably)
- **Key Projects:**
  - `Nour.AI`: Conversational web platform built with Django + LLM APIs + RAG architecture
  - `Fatoorah AI`: AI-driven invoice intake system for Saudi/Gulf ZATCA 15% VAT compliance + UiPath RPA
  - `n8n-ai-sales-agent`: Autonomous sales pipeline with n8n, OpenAI, and PostgreSQL
  - `AI-Agents`: Multi-step reasoning systems and tool-augmented agents using LangChain
  - Predictive Machine Learning: Internships at CodeAlpha & FlyRank

---

## 📄 License
MIT License. Created with pride for Asma Al-Garably.
