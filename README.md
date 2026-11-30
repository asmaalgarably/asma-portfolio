# Asma Al-Garably — Portfolio & Client-Side RAG

Personal developer portfolio for **Asma Al-Garably**, AI Engineer & Django Developer, with an integrated client-side vector RAG assistant.

## Overview

- **Bento Grid Layout:** Responsive editorial layout built with semantic HTML, CSS variables, light/dark themes, and zero runtime UI framework dependencies.
- **Engineering Case Studies:** Architectural breakdowns for **AI Security Agent** (LangGraph + Gemini 2.5 Flash), **Nour.AI** (Django + RAG + SSE streaming), **DAFTAR** (offline-first Next.js POS PWA), **Fatoorah AI** (ZATCA 15% VAT + OCR + UiPath RPA), **n8n AI Sales Agent**, and **Smart Diabetes Risk & Medical OCR**.
- **Client-Side Vector RAG Engine:** Self-contained TF-IDF vector search and grounded response synthesis running directly in the browser without a backend server.

## Architecture & Stack

### Front-End
- Semantic HTML5 and CSS3 with custom theme tokens (`css/main.css`, `css/portfolio.css`, `css/chatbot.css`).
- Vanilla ES6+ JavaScript (`js/app.js`, `js/data-service.js`, `js/rag-engine.js`, `js/chatbot-ui.js`).

### Client-Side RAG Pipeline
- **Knowledge Base (`data/knowledge_base/*.md`):** Markdown documents covering projects, background, skills, and contact details.
- **Vector Index (`data/knowledge_base/index.json`):** Pre-indexed vocabulary with smoothed IDF weights and L2-normalized chunk vectors.
- **Cosine Similarity (`js/rag-engine.js`):** Computes query-chunk cosine similarity directly in JavaScript and synthesizes source-grounded English and Arabic answers.

## Repository Structure

```text
asma-portfolio/
├── index.html
├── package.json
├── README.md
├── assets/
│   └── projects/
├── css/
│   ├── main.css
│   ├── portfolio.css
│   └── chatbot.css
├── js/
│   ├── app.js
│   ├── chatbot-ui.js
│   ├── data-service.js
│   ├── rag-engine.js
│   └── sound-fx.js
├── data/
│   └── knowledge_base/
│       └── index.json
├── scripts/
│   ├── build_rag_index.py
│   └── test_rag.py
└── tests/
    ├── rag_engine.test.js
    └── e2e_smoke_test.py
```

## Running Locally

Using Python:
```bash
python -m http.server 8000
```

Or using Node.js:
```bash
npx serve .
```

Then open `http://localhost:8000`.

## Testing

Run all suites:
```bash
npm test
```

Individual test commands:
- `node tests/rag_engine.test.js` — Unit and retrieval tests for `ServerlessRAGEngine`
- `python scripts/test_rag.py` — Python retrieval benchmark against `index.json`
- `python tests/e2e_smoke_test.py` — HTTP smoke test verifying static assets and knowledge base endpoints

Rebuilding the vector index after editing `data/knowledge_base/*.md`:
```bash
python scripts/build_rag_index.py
```

## License

MIT
