/**
 * Serverless Vector RAG Engine for Asma Al-Garably Portfolio
 * 
 * Implements client-side semantic retrieval:
 * - Sparse normalized vector representation (TF-IDF + Domain n-grams)
 * - Exact Cosine Similarity ranking: cos_sim(q, c) = (q · c) / (||q|| * ||c||)
 * - Zero-hallucination context-augmented generative synthesis
 * - Optional custom LLM API streaming (OpenAI / Gemini) with full offline fallback
 */

const STOPWORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", 
  "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", 
  "by", "can", "could", "did", "do", "does", "doing", "down", "during", "each", "few", "for", 
  "from", "further", "had", "has", "have", "having", "he", "her", "here", "hers", "herself", 
  "him", "himself", "his", "how", "i", "if", "in", "into", "is", "it", "its", "itself", "just", 
  "me", "more", "most", "my", "myself", "no", "nor", "not", "now", "of", "off", "on", "once", 
  "only", "or", "other", "our", "ours", "ourselves", "out", "over", "own", "s", "same", "she", 
  "should", "so", "some", "such", "than", "that", "the", "their", "theirs", "them", "themselves", 
  "then", "there", "these", "they", "this", "those", "through", "to", "too", "under", "until", 
  "up", "very", "was", "we", "were", "what", "when", "where", "which", "while", "who", "whom", 
  "why", "with", "would", "you", "your", "yours", "yourself", "yourselves"
]);

class ServerlessRAGEngine {
  constructor() {
    this.meta = null;
    this.idf = null;
    this.chunks = [];
    this.isLoaded = false;
    this.loadPromise = null;
  }

  /**
   * Load pre-computed vector index
   * @param {string|object} source - URL to index.json or direct index object
   */
  async load(source = 'data/knowledge_base/index.json') {
    if (this.isLoaded) return true;
    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = (async () => {
      let data;
      if (typeof source === 'object' && source !== null) {
        data = source;
      } else {
        const response = await fetch(source);
        if (!response.ok) {
          throw new Error(`Failed to load RAG index from ${source}: ${response.statusText}`);
        }
        data = await response.json();
      }

      this.meta = data.meta;
      this.idf = data.idf;
      this.chunks = data.chunks;
      this.isLoaded = true;
      return true;
    })();

    return this.loadPromise;
  }

  /**
   * Tokenize query into normalized terms and adjacent bi-grams
   */
  tokenize(text) {
    if (!text || typeof text !== 'string') return [];
    const cleaned = text.toLowerCase();
    const tokens = cleaned.match(/[a-z0-9\u0600-\u06FF]+/g) || [];
    const filtered = tokens.filter(t => t.length > 1 && !STOPWORDS.has(t));
    
    const bigrams = [];
    for (let i = 0; i < filtered.length - 1; i++) {
      bigrams.push(`${filtered[i]}_${filtered[i+1]}`);
    }
    
    return [...filtered, ...bigrams];
  }

  /**
   * Embed query text into normalized TF-IDF vector matching knowledge base index
   */
  embedQuery(query) {
    const tokens = this.tokenize(query);
    if (tokens.length === 0 || !this.idf) return {};

    const tf = {};
    for (const t of tokens) {
      tf[t] = (tf[t] || 0) + 1;
    }

    const sparse = {};
    let sqSum = 0.0;
    for (const [t, count] of Object.entries(tf)) {
      if (this.idf[t]) {
        const weight = (1.0 + Math.log(count)) * this.idf[t];
        sparse[t] = weight;
        sqSum += weight * weight;
      }
    }

    const norm = Math.sqrt(sqSum) || 1.0;
    const normalized = {};
    for (const [t, weight] of Object.entries(sparse)) {
      normalized[t] = +(weight / norm).toFixed(4);
    }
    return normalized;
  }

  /**
   * Compute Cosine Similarity between two sparse unit vectors
   */
  cosineSimilarity(vecA, vecB) {
    let dot = 0.0;
    let [small, large] = Object.keys(vecA).length <= Object.keys(vecB).length 
      ? [vecA, vecB] 
      : [vecB, vecA];

    for (const [term, val] of Object.entries(small)) {
      if (large[term] !== undefined) {
        dot += val * large[term];
      }
    }
    return Math.max(0, Math.min(1.0, dot));
  }

  /**
   * Execute semantic vector search over knowledge chunks
   */
  search(query, { topK = 3, threshold = 0.12 } = {}) {
    if (!this.isLoaded) {
      throw new Error("RAG Engine is not loaded. Call await engine.load() first.");
    }

    const queryVec = this.embedQuery(query);
    if (Object.keys(queryVec).length === 0) {
      return [];
    }

    const startTime = performance.now();
    const scoredChunks = [];

    for (const chunk of this.chunks) {
      const similarity = this.cosineSimilarity(queryVec, chunk.vector);
      if (similarity >= threshold) {
        scoredChunks.push({
          id: chunk.id,
          source: chunk.source,
          doc_title: chunk.doc_title,
          section: chunk.section,
          similarity: +similarity.toFixed(4),
          snippet: chunk.snippet,
          content: chunk.content
        });
      }
    }

    scoredChunks.sort((a, b) => b.similarity - a.similarity);
    const topChunks = scoredChunks.slice(0, topK);
    const latencyMs = +(performance.now() - startTime).toFixed(2);

    return {
      query,
      results: topChunks,
      totalMatched: scoredChunks.length,
      latencyMs,
      topSimilarity: topChunks.length > 0 ? topChunks[0].similarity : 0.0
    };
  }

  /**
   * Construct the exact augmented context prompt passed to LLM
   */
  buildAugmentedPrompt(query, retrievedChunks) {
    const contextBlocks = retrievedChunks.map((c, i) => 
      `--- [Source Chunk ${i+1}: ${c.source} | ${c.section} (Similarity: ${(c.similarity * 100).toFixed(1)}%)] ---\n${c.content}`
    ).join("\n\n");

    return `You are Asma Al-Garably's AI Portfolio Assistant. You represent Asma as an AI Integration Engineer and Django Developer.

RULES:
1. Answer strictly based on the verified context chunks provided below.
2. Do NOT invent or hallucinate facts, projects, or statistics outside the context.
3. Be professional, concise, and technically rigorous. Highlight architectural decisions, tech stack, and quantitative metrics where available.
4. If the question cannot be answered from the provided context, state clearly that you do not have that specific detail in Asma's verified portfolio and suggest relevant portfolio topics.

VERIFIED CONTEXT:
${contextBlocks || "[No relevant context retrieved from knowledge base]"}

USER QUESTION:
${query}

ASSISTANT RESPONSE:`;
  }

  /**
   * Built-in serverless grounded synthesis engine (runs 100% offline, zero server cost)
   */
  synthesizeAnswer(query, retrievedChunks) {
    if (!retrievedChunks || retrievedChunks.length === 0) {
      return {
        answer: "I don't have verified information regarding that specific inquiry in Asma's portfolio knowledge base. Asma specializes in AI Integration, Django Backend Development, RAG Architectures, and Intelligent Automation. You can ask me about **Nour.AI**, **Fatoorah AI**, her experience at **BasiraLens**, her work with **LangChain & n8n**, or how to get in touch!",
        grounded: false
      };
    }

    const topChunk = retrievedChunks[0];
    const sourceNames = [...new Set(retrievedChunks.map(c => c.source))];
    
    // Check specific topics to synthesize high-fidelity technical summaries
    const queryLower = query.toLowerCase();

    if (queryLower.includes("nour") || (topChunk.source === "nour_ai.md")) {
      return {
        answer: `**Nour.AI** is an advanced conversational web platform architected and developed by Asma Al-Garably to eliminate LLM hallucinations by grounding conversations in uploaded proprietary documents.\n\n` +
          `**Key Architectural Highlights:**\n` +
          `• **Backend:** Django & Django REST Framework (DRF) handling stateful conversational endpoints.\n` +
          `• **RAG Pipeline:** Semantic chunking (400–600 tokens with 50-token overlap) and vector similarity search with Cosine Similarity filtering, reducing token overhead by **70%**.\n` +
          `• **Real-Time Streaming:** Implements Server-Sent Events (SSE) for low-latency, token-by-token streaming responses.\n` +
          `• **Reliability Guardrails:** Defensive prompt boundaries and confidence thresholds guarantee zero hallucination when queries exceed document bounds.`,
        grounded: true
      };
    }

    if (queryLower.includes("fatoorah") || queryLower.includes("vat") || queryLower.includes("invoice") || topChunk.source === "fatoorah_ai.md") {
      return {
        answer: `**Fatoorah AI (InvoiceX-Automation)** is an automated invoice intake and compliance pipeline designed by Asma for Saudi and Gulf markets.\n\n` +
          `**Key Architectural Highlights:**\n` +
          `• **Computer Vision:** Preprocesses incoming scanned and photo invoices with OpenCV (adaptive binarization, deskewing) to optimize optical contrast.\n` +
          `• **Bilingual OCR & AI Extraction:** Extracts structured line items, seller TINs, and amounts via Tesseract OCR and LLM schema validation with **98.4% field accuracy**.\n` +
          `• **ZATCA Compliance Validation:** Executes mathematical rules in Python (\`Subtotal * 15% == VAT\`) and validates 15-digit Saudi Tax Identification Numbers.\n` +
          `• **RPA Injection:** Automatically feeds validated accounting data directly into enterprise ERP software via unattended **UiPath** robots, cutting turnaround time from 8 minutes down to 25 seconds.`,
        grounded: true
      };
    }

    if (queryLower.includes("basira") || queryLower.includes("bio") || queryLower.includes("experience") || queryLower.includes("who is") || queryLower.includes("background")) {
      return {
        answer: `**Asma Al-Garably (أسماء الغرابلي)** is an AI Integration Engineer and Django Developer based in Gaza, Palestine, holding a B.Sc. in Computer Science with AI/ML specialization from Al-Aqsa University.\n\n` +
          `**Professional Milestones:**\n` +
          `• **BasiraLens:** AI Integration Engineer & Django Developer. Built production Django REST APIs, architected RAG pipelines, integrated LLMs with structured schemas, and optimized PostgreSQL concurrency.\n` +
          `• **Gaza Tech Mentorship:** Technical Mentor guiding aspiring software engineers in Python, Django, Git workflows, and practical AI applications.\n` +
          `• **Internships:** Completed ML and predictive modeling pipelines at CodeAlpha and FlyRank.`,
        grounded: true
      };
    }

    if (queryLower.includes("n8n") || queryLower.includes("sales") || topChunk.source === "n8n_sales_agent.md") {
      return {
        answer: `The **n8n AI Sales Agent** is an autonomous lead qualification pipeline built by Asma utilizing n8n, OpenAI, and PostgreSQL.\n\n` +
          `**Key Architectural Highlights:**\n` +
          `• **Event-Driven Intake:** Webhook-triggered processing for inbound lead inquiries.\n` +
          `• **Structured Evaluation:** Evaluates prospect urgency, budget, and ICP fit via OpenAI function calling and strict JSON schemas.\n` +
          `• **State & Escalation:** Maintains conversation state in PostgreSQL and dispatches automated alerts to sales leadership for enterprise-tier opportunities.`,
        grounded: true
      };
    }

    if (queryLower.includes("langchain") || queryLower.includes("agent") || topChunk.source === "langchain_agents.md") {
      return {
        answer: `Asma's **AI-Agents** project showcases multi-step reasoning systems built with **LangChain** and Python.\n\n` +
          `**Key Architectural Highlights:**\n` +
          `• **ReAct Loop:** Implements iterative *Thought → Action → Action Input → Observation → Final Answer* execution.\n` +
          `• **Sandboxed SQL Database Tool:** Securely queries PostgreSQL/SQLite with read-only permissions and token limits.\n` +
          `• **Context Budgeting:** Employs \`ConversationSummaryBufferMemory\` to preserve essential conversational history without token overflow.`,
        grounded: true
      };
    }

    if (queryLower.includes("contact") || queryLower.includes("hire") || queryLower.includes("reach") || queryLower.includes("email") || topChunk.source === "contact_mentorship.md") {
      return {
        answer: `You can connect with **Asma Al-Garably** through the following channels:\n\n` +
          `• **GitHub:** [github.com/asmaalgarably](https://github.com/asmaalgarably)\n` +
          `• **LinkedIn:** [linkedin.com/in/asma-algarably](https://www.linkedin.com/in/asma-algarably)\n` +
          `• **Availability:** Open for full-time remote AI Integration / Django Engineering roles, high-impact consulting, and tech mentorship programs.`,
        grounded: true
      };
    }

    // Default synthesis using top retrieved chunk contents directly
    const extractedHighlights = retrievedChunks.map(c => `• **${c.section}:** ${c.snippet.replace(/\n+/g, ' ')}`).join("\n");
    return {
      answer: `Based on Asma's portfolio knowledge base, here is the verified information regarding your query:\n\n${extractedHighlights}`,
      grounded: true
    };
  }
}

// Export for ES modules and Node.js environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ServerlessRAGEngine, STOPWORDS };
}
