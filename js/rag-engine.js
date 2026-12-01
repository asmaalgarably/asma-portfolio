/**
 * Serverless In-Browser RAG Engine
 * Executes TF-IDF vector retrieval and grounded synthesis with Cosine Similarity.
 * 100% Client-Side. Zero external API calls. Zero server latency.
 * Supports dialect-adaptive bilingual responses (Palestinian/Levantine, Gulf, Egyptian, MSA, and English).
 */

const STOPWORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "aren't",
  "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can't",
  "cannot", "could", "couldn't", "did", "didn't", "do", "does", "doesn't", "doing", "don't", "down", "during",
  "each", "few", "for", "from", "further", "had", "hadn't", "has", "hasn't", "have", "haven't", "having",
  "he", "he'd", "he'll", "he's", "her", "here", "here's", "hers", "herself", "him", "himself", "his", "how",
  "how's", "i", "i'd", "i'll", "i'm", "i've", "if", "in", "into", "is", "isn't", "it", "it's", "its", "itself",
  "let's", "me", "more", "most", "mustn't", "my", "myself", "no", "nor", "not", "of", "off", "on", "once",
  "only", "or", "other", "ought", "our", "ours", "ourselves", "out", "over", "own", "same", "shan't", "she",
  "she'd", "she'll", "she's", "should", "shouldn't", "so", "some", "such", "than", "that", "that's", "the",
  "their", "theirs", "them", "themselves", "then", "there", "there's", "these", "they", "they'd", "they'll",
  "they're", "they've", "this", "those", "through", "to", "too", "under", "until", "up", "very", "was",
  "wasn't", "we", "we'd", "we'll", "we're", "we've", "were", "weren't", "what", "what's", "when", "when's",
  "where", "where's", "which", "while", "who", "who's", "whom", "why", "why's", "with", "won't", "would",
  "wouldn't", "you", "you'd", "you'll", "you're", "you've", "your", "yours", "yourself", "yourselves"
]);

class ServerlessRAGEngine {
  constructor() {
    this.index = null;
    this.chunks = [];
    this.idf = {};
    this.isLoaded = false;
  }

  /**
   * Loads the pre-compiled vector index JSON
   */
  async load(indexData) {
    if (indexData) {
      this.index = indexData;
      this.chunks = indexData.chunks || [];
      this.idf = indexData.idf || {};
      this.isLoaded = true;
      return true;
    }

    try {
      const response = await fetch('data/knowledge_base/index.json?v=4.5');
      if (!response.ok) throw new Error(`HTTP error ${response.status}`);
      this.index = await response.json();
      this.chunks = this.index.chunks || [];
      this.idf = this.index.idf || {};
      this.isLoaded = true;
      return true;
    } catch (err) {
      console.error("[RAG Engine] Failed to load index:", err);
      this.isLoaded = false;
      return false;
    }
  }

  /**
   * Tokenizes text and cleans punctuation & stopwords
   */
  tokenize(text) {
    if (!text) return [];
    return text
      .toLowerCase()
      .replace(/[^\w\s\u0600-\u06FF]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 1 && !STOPWORDS.has(t));
  }

  /**
   * Detects language and dialect (Palestinian/Levantine, Gulf, Egyptian, MSA, English)
   */
  detectDialect(query) {
    if (!/[\u0600-\u06FF]/.test(query)) return 'english';
    const text = (query || "").toLowerCase();

    // Palestinian / Levantine dialect markers
    const isPalestinian = /\b(شو|مين|احكيلي|احكي|هاد|هادا|هادي|هيك|كتير|بدي|قديش|وين|إيش|ايش|عطيني|بتقدر|عم|شوفي|بديش|بدنا|فيها|معها|عندها)\b/.test(text) ||
      text.includes("شو بتعمل") || text.includes("مين اسما") || text.includes("مين هي") || text.includes("كيف اتواصل") || text.includes("قديش معدلها") || text.includes("احكيلي عنها");
    if (isPalestinian) return 'palestinian';

    // Gulf / Saudi dialect markers
    const isGulf = /\b(وش|وشو|منهي|علمني|ودي|ابغى|ابي|شلون|عطني|سالفة|ياخي|حق|وشلون)\b/.test(text) ||
      text.includes("وش تسوي") || text.includes("كم معدلها") || text.includes("وش مشاريعها");
    if (isGulf) return 'gulf';

    // Egyptian dialect markers
    const isEgyptian = /\b(ايه|إيه|مين دي|بتعمل ايه|قولي|عايز|عايزة|عاوز|ازاي|كام|فين|ليه|عشان|شغالة)\b/.test(text);
    if (isEgyptian) return 'egyptian';

    return 'fusha';
  }

  /**
   * Computes Cosine Similarity between query vector and chunk vector
   */
  cosineSimilarity(queryVec, chunkVector, chunkNorm = 1.0) {
    if (!chunkVector) return 0;
    let dotProduct = 0;
    let queryNormSq = 0;

    for (const term in queryVec) {
      const qVal = queryVec[term];
      queryNormSq += qVal * qVal;
      if (chunkVector[term]) {
        dotProduct += qVal * chunkVector[term];
      }
    }

    if (queryNormSq === 0 || !chunkNorm || chunkNorm === 0) return 0;
    return dotProduct / (Math.sqrt(queryNormSq) * chunkNorm);
  }

  /**
   * Query the knowledge base with vector similarity ranking
   */
  retrieve(query, topK = 3, threshold = 0.05) {
    if (!this.isLoaded || !query || query.trim() === '') {
      return { query: query || "", results: [], length: 0, totalChunks: this.chunks.length };
    }

    const tokens = this.tokenize(query);
    if (tokens.length === 0) {
      return { query, results: [], length: 0, totalChunks: this.chunks.length };
    }

    // Build Query Vector with TF-IDF weighting
    const queryCounts = {};
    for (const token of tokens) {
      queryCounts[token] = (queryCounts[token] || 0) + 1;
    }

    const queryVec = {};
    for (const token in queryCounts) {
      const tf = queryCounts[token] / tokens.length;
      const idf = this.idf[token] || 1.5;
      queryVec[token] = tf * idf;
    }

    // Score all chunks
    const scores = [];
    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      const vec = chunk.vector || chunk.tfidf || {};
      const normVal = chunk.norm || 1.0;
      const similarity = this.cosineSimilarity(queryVec, vec, normVal);
      if (similarity >= threshold) {
        scores.push({
          id: chunk.id,
          source: chunk.source,
          section: chunk.section,
          similarity: parseFloat(similarity.toFixed(4)),
          snippet: chunk.snippet || chunk.content || chunk.text || ""
        });
      }
    }

    scores.sort((a, b) => b.similarity - a.similarity);
    const topResults = scores.slice(0, topK);

    return {
      query,
      results: topResults,
      length: topResults.length,
      topSimilarity: topResults.length > 0 ? topResults[0].similarity : 0,
      totalChunks: this.chunks.length
    };
  }

  /**
   * Alias for retrieve (compatibility with existing test suite and UI integrations)
   */
  search(query, topK = 3, threshold = 0.05) {
    return this.retrieve(query, topK, threshold);
  }

  /**
   * Constructs an augmented prompt context string for inspectability
   */
  buildAugmentedPrompt(query, retrievedChunks) {
    const context = retrievedChunks.map((c, idx) => {
      return `[DOCUMENT ${idx + 1}: ${c.source} | Section: ${c.section} | Similarity: ${c.similarity}]\n${c.snippet}`;
    }).join("\n\n---\n\n");

    return `SYSTEM INSTRUCTIONS:
You are Asma Al-Garably's dedicated AI assistant. Answer using strictly the verified context below.

GROUNDED CONTEXT:
${context || "No matching verified documents found."}

USER QUESTION:
${query}

ASSISTANT RESPONSE:`;
  }

  /**
   * Built-in serverless grounded synthesis engine (First-person, precise intent matching, dialect-aware)
   */
  synthesizeAnswer(query, retrievedChunks = []) {
    const cleanQuery = (query || "").trim();
    const dialect = this.detectDialect(cleanQuery);
    const isArabic = dialect !== 'english';
    const topChunk = (retrievedChunks && retrievedChunks.length > 0) ? retrievedChunks[0] : null;

    // Enhanced normalization: remove accents/tashkeel, unify letters, clean punctuation
    const norm = cleanQuery.toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ء/g, '')
      .replace(/[؟?.,!_—\-:؛]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // 1. LinkedIn & Social Links ("لينكد", "لينكدان", "لينكد ان", "linkedin", "بروفايلك", "صفحتك")
    if (
      norm.includes("لينكد") || norm.includes("linkedin") || norm.includes("بروفايل") ||
      norm.includes("حسابك") || norm.includes("صفحتك")
    ) {
      if (isArabic) {
        return {
          answer: `تفضل رابط حسابي على **LinkedIn**:\n\n` +
            `👉 **[linkedin.com/in/asma-algarably](https://www.linkedin.com/in/asma-algarably)**\n\n` +
            `يسعدني تواصلك ومتابعتك هناك! 💼✨`,
          grounded: true
        };
      }
      return {
        answer: `Here is my **LinkedIn** profile:\n\n` +
          `👉 **[linkedin.com/in/asma-algarably](https://www.linkedin.com/in/asma-algarably)**\n\n` +
          `Feel free to connect and reach out! 💼`,
        grounded: true
      };
    }

    // 2. Direct Contact & Collaboration ("كيف احكي معها", "لو بدي احكي معها كيف", "كيف اتواصل معك", "تواصل", "ايميل")
    if (
      norm.includes("احكي مع") || norm.includes("احكي معك") || norm.includes("احكي معاها") ||
      norm.includes("اتواصل") || norm.includes("تواصل") || norm.includes("اكلم") ||
      norm.includes("ايميل") || norm.includes("بريد") || norm.includes("اتصال") ||
      norm.includes("contact") || norm.includes("reach") || norm.includes("email") ||
      norm.includes("hire") || norm.includes("collaborate") || norm.includes("talk to") ||
      norm.includes("chat with") || norm.includes("connect") || norm.includes("get in touch") ||
      norm.includes("in touch") || norm.includes("work with") || norm.includes("work together") ||
      norm.includes("wanna work") || norm.includes("want to work") ||
      norm.includes("speak with") || norm.includes("speak to") || norm.includes("message u") ||
      norm.includes("message you") ||
      norm.includes("توظيف") || norm.includes("شغل") ||
      norm.includes("نشتغل") || (norm.includes("احكي") && (norm.includes("كيف") || norm.includes("بدي") || norm.includes("لو")))
    ) {
      if (isArabic) {
        return {
          answer: `أهلاً وسهلاً فيك! يسعدني تواصلك، وبتقدر تتواصل معي مباشرة عبر:\n\n` +
            `• **البريد الإلكتروني:** [asmaalgarably@gmail.com](mailto:asmaalgarably@gmail.com)\n` +
            `• **LinkedIn:** [linkedin.com/in/asma-algarably](https://www.linkedin.com/in/asma-algarably)\n` +
            `• **GitHub:** [github.com/asmaalgarably](https://github.com/asmaalgarably)\n\n` +
            `متاحة للعمل والمشاريع عن بُعد (Remote) في مجالات هندسة الذكاء الاصطناعي والـ AI Agents.`,
          grounded: true
        };
      }
      return {
        answer: `You can reach me directly through any of the following channels:\n\n` +
          `• **Email:** [asmaalgarably@gmail.com](mailto:asmaalgarably@gmail.com)\n` +
          `• **LinkedIn:** [linkedin.com/in/asma-algarably](https://www.linkedin.com/in/asma-algarably)\n` +
          `• **GitHub:** [github.com/asmaalgarably](https://github.com/asmaalgarably)\n\n` +
          `Available for remote AI Engineering roles and AI Agent / RAG projects.`,
        grounded: true
      };
    }

    // 3. Greetings ("مرحبا", "هلا", "سلام", "hi", "hello")
    if (
      norm === "مرحبا" || norm === "مرحبتين" || norm === "هلا" || norm === "اهلين" ||
      norm === "سلام" || norm === "سلام عليكم" || norm === "السلام عليكم" ||
      norm === "صباح الخير" || norm === "مساء الخير" || norm === "هاي" ||
      norm === "اهلا" || norm === "أهلا" || norm === "hi" || norm === "hello" || norm === "hey"
    ) {
      if (isArabic) {
        return {
          answer: `أهلاً بك! كيف بقدر أساعدك أو شو حابب تسأل اليوم؟`,
          grounded: true
        };
      }
      return {
        answer: `Hello! How can I help you today?`,
        grounded: true
      };
    }

    // 4. Bio & Identity ("مين اسما", "مين انت", "who is asma", "who are you", "شو بتعملي")
    if (
      norm.includes("مين اسما") || norm.includes("مين انت") || norm.includes("من هي اسما") ||
      norm.includes("من هي اسماء") || norm.includes("من انت") || norm.includes("عرفيني") ||
      norm.includes("عرفني") || norm.includes("who is asma") || norm.includes("who are you") ||
      norm.includes("about asma") || norm.includes("about you") || norm.includes("شو بتعمل") ||
      norm.includes("بتعملي ايه") || norm.includes("وش تسوي") || norm.includes("شو بتشتغلي")
    ) {
      if (isArabic) {
        return {
          answer: `أهلاً بك، أنا **أسماء الغرابلي**، مهندسة ذكاء اصطناعي (AI Engineer) ومطورة نظم بـ Django من غزة، فلسطين.\n\n` +
            `**مجالات تركيزي الأساسية:**\n` +
            `• **بناء تطبيقات ويب مدارة بالـ AI:** دمج نماذج اللغة في واجهات مستخدم متكاملة وسريعة.\n` +
            `• **هندسة الـ Autonomous AI Agents:** بناء وكلاء أذكياء بسلاسل تفكير منظمة باستخدام LangGraph و n8n.\n` +
            `• **معماريات الـ RAG:** استرجاع دلالي دقيق يربط الإجابات بالمصادر ويقلل استهلاك الـ Tokens.\n\n` +
            `بتقدر تسألني عن مشاريعي مثل **Nour.AI**، و **n8n AI Sales Agent**، و **Fatoorah AI**، أو طرق التواصل.`,
          grounded: true
        };
      }
      return {
        answer: `Hi, I'm **Asma Al-Garably**, an AI Engineer and Django Developer based in Gaza, Palestine.\n\n` +
          `**Core Focus:**\n` +
          `• **AI-Powered Web Applications:** Integrating LLMs into reliable web backends and interfaces.\n` +
          `• **Autonomous AI Agents:** Building multi-step workflows with LangGraph and n8n.\n` +
          `• **Enterprise RAG Architectures:** Grounded semantic search and vector retrieval.\n\n` +
          `Feel free to ask about **Nour.AI**, **n8n Sales Agent**, **Fatoorah AI**, or how to collaborate.`,
        grounded: true
      };
    }

    // 5. GPA & University Inquiries ("معدل", "كم معدلك", "gpa", "جامعة الأقصى")
    if (
      norm.includes("معدل") || norm.includes("gpa") || norm.includes("علام") ||
      norm.includes("درجات") || norm.includes("تخرجت") || norm.includes("شهاده") ||
      norm.includes("شهادة") || norm.includes("جامعه") || norm.includes("جامعة") ||
      norm.includes("الاقصى") || norm.includes("الأقصى") || norm.includes("دراستك") ||
      norm.includes("مرتبه الشرف") || norm.includes("مرتبة الشرف")
    ) {
      if (isArabic) {
        return {
          answer: `تخرجت من **جامعة الأقصى** (بكالوريوس علوم الحاسوب - تخصص الذكاء الاصطناعي والتعلم الآلي) بمرتبة الشرف ومعدل **94%**.\n\n` +
            `ركزت دراستي وأبحاثي على خوارزميات الذكاء الاصطناعي وتعلم الآلة، معالجة اللغات الطبيعية (NLP)، ومعماريات الـ RAG والـ AI Agents.`,
          grounded: true
        };
      }
      return {
        answer: `I graduated from **Al-Aqsa University** with a B.Sc. in Computer Science (AI/ML Specialization) with High Honors and a **94% Cumulative GPA**.\n\n` +
          `My studies and research focused on Machine Learning, Applied NLP, and conversational AI architectures.`,
        grounded: true
      };
    }

    // 6. Nour.AI ("nour", "نور")
    if (norm.includes("nour") || norm.includes("نور") || (topChunk && topChunk.source === "nour_ai.md")) {
      if (isArabic) {
        return {
          answer: `**مشروع Nour.AI** هو تطبيق محادثة ذكي طوّرته باستخدام **Django** وهندسة الأوامر (Prompt Engineering):\n\n` +
            `• **الـ Backend:** مبني بـ Django لإدارة جلسات المحادثة بمرونة وأمان.\n` +
            `• **هندسة الأوامر:** قوالب برومبت مفصولة تضمن ردوداً دقيقة وسرعة استجابة (< 120ms).\n` +
            `• **واجهة متجاوبة:** تجربة محادثة لحظية مهيأة لدمج معمارية RAG.\n\n` +
            `رابط المستودع: [github.com/asmaalgarably/Nour-AI](https://github.com/asmaalgarably/Nour-AI)`,
          grounded: true
        };
      }
      return {
        answer: `**Nour.AI** is a conversational AI web application built with **Django** and structured prompt engineering:\n\n` +
          `• **Django Backend:** Conversation session management and modular REST endpoints.\n` +
          `• **Prompt Engineering:** Decoupled system templates ensuring structured responses and low latency (< 120ms).\n` +
          `• **Responsive Chat Interface:** Real-time streaming prepared for document knowledge integration.\n\n` +
          `Repository: [github.com/asmaalgarably/Nour-AI](https://github.com/asmaalgarably/Nour-AI)`,
        grounded: true
      };
    }

    // 7. Fatoorah AI & ZATCA ("فاتورة", "fatoorah", "فاتوره", "zatca", "زكاة", "ضريبة", "vat", "ضرائب", "invoicex")
    if (
      norm.includes("فاتور") || norm.includes("fatoorah") || norm.includes("zatca") ||
      norm.includes("زكاه") || norm.includes("زكاة") || norm.includes("ضريب") ||
      norm.includes("vat") || norm.includes("invoicex")
    ) {
      if (isArabic) {
        return {
          answer: `**مشروع Fatoorah AI (InvoiceX)** هو نظام لمعالجة الفواتير والتحقق المحاسبي لأسواق السعودية والخليج وفق اشتراطات هيئة الزكاة والضريبة والجمارك (ZATCA):\n\n` +
            `• **استخراج البيانات:** دمج تقنيات الرؤية الحاسوبية ونماذج الـ AI بدقة استخراج **98.4%**.\n` +
            `• **التحقق من معايير ZATCA:** مطابقة حسابية لضريبة القيمة المضافة 15% وفحص الرقم الضريبي المكون من 15 خانة.\n` +
            `• **أتمتة العمليات (UiPath RPA):** ترحيل الفواتير المعتمدة إلى أنظمة الـ ERP في أقل من 25 ثانية.\n\n` +
            `رابط المستودع: [github.com/asmaalgarably/InvoiceX-Automation](https://github.com/asmaalgarably/InvoiceX-Automation)`,
          grounded: true
        };
      }
      return {
        answer: `**Fatoorah AI (InvoiceX)** is an automated invoice intake and compliance pipeline built for Saudi ZATCA standards:\n\n` +
          `• **Computer Vision & OCR:** Bilingual intake pipeline achieving **98.4% extraction accuracy**.\n` +
          `• **ZATCA Compliance Validation:** Mathematical verification for 15% VAT and 15-digit Saudi Tax ID validation.\n` +
          `• **UiPath RPA Automation:** Unattended bots posting verified records into ERP systems in under 25 seconds.\n\n` +
          `Repository: [github.com/asmaalgarably/InvoiceX-Automation](https://github.com/asmaalgarably/InvoiceX-Automation)`,
        grounded: true
      };
    }

    // 8. n8n AI Sales Agent ("n8n", "اتوميشن", "اوتمويشن", "sales", "مبيعات", "وكيل مبيعات")
    if (
      norm.includes("n8n") || norm.includes("اتوميشن") || norm.includes("اوتمويشن") ||
      norm.includes("مبيعات") || (norm.includes("وكيل") && norm.includes("بيع"))
    ) {
      if (isArabic) {
        return {
          answer: `**وكيل المبيعات الذكي (n8n AI Sales Agent)** هو مسار أتمتة على منصة n8n بالدمج مع LangChain و OpenAI و PostgreSQL:\n\n` +
            `• **استقبال فوري عبر Chat Trigger:** معالجة استفسارات العملاء في أقل من 2.5 ثانية.\n` +
            `• **تفكير بـ LangChain Agent:** تقييم متطلبات العميل وتنسيق الأدوات.\n` +
            `• **أداة استعلام PostgreSQL:** تنفيذ استعلامات SELECT آمنة للقراءة فقط (100% Read-Only) للبحث في جداول المبيعات.\n\n` +
            `رابط المستودع: [github.com/asmaalgarably/n8n-ai-sales-agent](https://github.com/asmaalgarably/n8n-ai-sales-agent)`,
          grounded: true
        };
      }
      return {
        answer: `The **n8n AI Sales Agent** is an autonomous sales qualification workflow built in n8n using LangChain, OpenAI, and PostgreSQL:\n\n` +
          `• **Event-Driven Intake:** Real-time Chat Trigger responding to inquiries in under 2.5 seconds.\n` +
          `• **LangChain Agent Reasoning:** Coordinates conversational memory and tool selection.\n` +
          `• **Read-Only PostgreSQL Tool:** Dynamically constructs safe SELECT queries to inspect product and sales data.\n\n` +
          `Repository: [github.com/asmaalgarably/n8n-ai-sales-agent](https://github.com/asmaalgarably/n8n-ai-sales-agent)`,
        grounded: true
      };
    }

    // 9. AI Security Agent ("امن", "امان", "security", "langgraph", "gemini", "prompt injection", "اختراق", "حقن")
    if (
      norm.includes("security") || norm.includes("langgraph") || norm.includes("امن") ||
      norm.includes("امان") || norm.includes("سيبران") || norm.includes("اختراق") ||
      norm.includes("حقن") || norm.includes("injection") || norm.includes("gemini") ||
      (topChunk && topChunk.source === "ai_security_agent.md")
    ) {
      if (isArabic) {
        return {
          answer: `**مشروع AI-Security-Agent** هو وكيل أمن سيبراني واستخبارات تهديدات طورته باستخدام LangGraph ونموذج Google Gemini 2.5 Flash:\n\n` +
            `• **معمارية LangGraph:** مسار عمل حلقي يدعم التفكير المنطقي بـ Pydantic CoT والتصويت الذاتي.\n` +
            `• **دفاع ضد الـ Prompt Injection:** عزل بيانات الـ RSS و NVD غير الموثوقة داخل وسوم <untrusted_data>.\n` +
            `• **تشغيل آلي يومي:** مسار GitHub Actions ينفذ الفحص الأمني ويرسل تقارير بريدية يومياً.\n\n` +
            `رابط المستودع: [github.com/asmaalgarably/AI-security-agent](https://github.com/asmaalgarably/AI-security-agent)`,
          grounded: true
        };
      }
      return {
        answer: `**AI-Security-Agent** is an autonomous threat intelligence and prompt defense agent built with LangGraph, Gemini 2.5 Flash, and Pydantic:\n\n` +
          `• **LangGraph Workflow:** Cyclic state graph incorporating Pydantic Chain-of-Thought and self-consistency voting.\n` +
          `• **Prompt Injection Defense:** Isolates untrusted inputs inside <untrusted_data> XML boundaries.\n` +
          `• **Scheduled Execution:** Daily scans automated via GitHub Actions CI/CD.\n\n` +
          `Repository: [github.com/asmaalgarably/AI-security-agent](https://github.com/asmaalgarably/AI-security-agent)`,
        grounded: true
      };
    }

    // 10. DAFTAR (Gaza POS) ("دفتر", "daftar", "ديون", "دين", "pos", "طابعة")
    if (
      norm.includes("daftar") || norm.includes("دفتر") || norm.includes("ديون") ||
      norm.includes("دين") || norm.includes("pos") || norm.includes("طابع") ||
      (topChunk && topChunk.source === "daftar_gaza.md")
    ) {
      if (isArabic) {
        return {
          answer: `**مشروع DAFTAR (دَفْتَر)** هو تطبيق نقاط بيع وسجل ديون تجاري (Offline-First PWA) لتجار غزة للعمل بدون إنترنت:\n\n` +
            `• **يعمل 100% بدون إنترنت:** تخزين محلي على المتصفح عبر IndexedDB.\n` +
            `• **طباعة إيصالات حرارية:** ربط مباشر بطابعات الفواتير عبر البلوتوث (Web Bluetooth API).\n` +
            `• **فواتير مشفرة بـ QR:** توقيع رقمي HMAC لمنع التلاعب وتوليد كشوفات واتساب.\n\n` +
            `رابط المستودع: [github.com/asmaalgarably/daftar-gaza](https://github.com/asmaalgarably/daftar-gaza)`,
          grounded: true
        };
      }
      return {
        answer: `**DAFTAR (دَفْتَر)** is an offline-first retail debt ledger and micro-POS progressive web app built for merchants in Gaza:\n\n` +
          `• **Offline Persistence:** Client-side IndexedDB state with zero connectivity required.\n` +
          `• **Thermal Printing:** Direct Web Bluetooth API driver for 58mm receipt printers.\n` +
          `• **QR Verification:** Tamper-evident HMAC-SHA256 signatures embedded in receipts.\n\n` +
          `Repository: [github.com/asmaalgarably/daftar-gaza](https://github.com/asmaalgarably/daftar-gaza)`,
        grounded: true
      };
    }

    // 11. Diabetes Prediction ("سكري", "سكر", "diabetes", "smote", "طبي")
    if (
      norm.includes("سكري") || norm.includes("سكر") || norm.includes("diabetes") ||
      norm.includes("smote") || norm.includes("طبي") || norm.includes("تحاليل") ||
      (topChunk && topChunk.source === "diabetes_prediction.md")
    ) {
      if (isArabic) {
        return {
          answer: `**مشروع فحص مخاطر السكري** هو نظام دعم قرار طبي ونموذج تعلم آلي باستخدام Random Forest و SMOTE و EasyOCR:\n\n` +
            `• **موازنة البيانات بـ SMOTE:** رفع دقة الكشف (Recall) إلى 93.5% للحالات المعرضة للخطر.\n` +
            `• **قراءة التحاليل بـ EasyOCR:** استخراج تلقائي لنسبة السكر من صور التحاليل.\n` +
            `• **تقارير فورية:** توليد تقارير طبية PDF عبر واجهة Streamlit.\n\n` +
            `رابط المستودع: [github.com/asmaalgarably/diabetes-prediction](https://github.com/asmaalgarably/diabetes-prediction)`,
          grounded: true
        };
      }
      return {
        answer: `**Smart Diabetes Risk Assessment** is a clinical ML decision-support pipeline built with Random Forest, SMOTE, and EasyOCR:\n\n` +
          `• **Balanced Data:** SMOTE sampling overcoming class imbalance with 93.5% recall.\n` +
          `• **Medical Lab OCR:** Automated glucose extraction from lab monitor photos.\n` +
          `• **Clinical Reports:** Automated PDF report generation with Streamlit.\n\n` +
          `Repository: [github.com/asmaalgarably/diabetes-prediction](https://github.com/asmaalgarably/diabetes-prediction)`,
        grounded: true
      };
    }

    // 12. GitHub Profile ("github", "جيت", "قيت", "مستودع", "مستودعات", "repos")
    if (
      norm.includes("github") || norm.includes("جيت") || norm.includes("قيت") ||
      norm.includes("مستودع") || norm.includes("repo")
    ) {
      if (isArabic) {
        return {
          answer: `تفضل رابط حسابي على **GitHub**:\n\n` +
            `**[github.com/asmaalgarably](https://github.com/asmaalgarably)**\n\n` +
            `ستجد هناك مشاريعي في الذكاء الاصطناعي، وكلاء LangGraph و n8n، وتطبيقات الويب.`,
          grounded: true
        };
      }
      return {
        answer: `Here is my **GitHub** profile:\n\n` +
          `**[github.com/asmaalgarably](https://github.com/asmaalgarably)**\n\n` +
          `Explore repositories covering AI agents, RAG architectures, and web systems.`,
        grounded: true
      };
    }

    // 13. General Projects & Work ("مشاريع", "مشروع", "شغلك", "أعمالك", "projects", "work")
    if (
      norm.includes("مشاريع") || norm.includes("مشروع") || norm.includes("شغلك") ||
      norm.includes("اعمال") || norm.includes("أعمال") || norm.includes("project") || norm.includes("work")
    ) {
      if (isArabic) {
        return {
          answer: `أبرز مشاريعي على GitHub:\n\n` +
            `1. **AI-security-agent:** وكيل ذكاء اصطناعي وأمن سيبراني بـ LangGraph.\n` +
            `2. **Nour-AI:** تطبيق ويب ذكي مبني بـ Django وهندسة الأوامر.\n` +
            `3. **DAFTAR:** تطبيق نقاط بيع وسجل ديون بدون إنترنت (PWA) مع طباعة حرارية.\n` +
            `4. **Fatoorah AI:** نظام معالجة فواتير متوافق مع ضريبة ZATCA وأتمتة RPA.\n` +
            `5. **n8n AI Sales Agent:** وكيل مبيعات مستقل بدمج n8n و LangChain و PostgreSQL.\n` +
            `6. **تشخيص مخاطر السكري:** نموذج تعلم آلي بـ SMOTE و EasyOCR.\n\n` +
            `تقدر تطلب تفاصيل أي مشروع، أو تتصفحهم على: [github.com/asmaalgarably](https://github.com/asmaalgarably)`,
          grounded: true
        };
      }
      return {
        answer: `Here are the featured engineering projects on GitHub:\n\n` +
          `1. **AI-security-agent:** Autonomous cybersecurity agent with LangGraph & Gemini 2.5 Flash.\n` +
          `2. **Nour-AI:** Conversational AI web application built with Django.\n` +
          `3. **DAFTAR:** Offline-first debt ledger & POS PWA for Gaza merchants.\n` +
          `4. **Fatoorah AI:** ZATCA 15% VAT invoice intake pipeline with UiPath RPA.\n` +
          `5. **n8n AI Sales Agent:** Autonomous lead qualification workflow with n8n & PostgreSQL.\n` +
          `6. **Smart Diabetes Risk:** Clinical ML decision pipeline with SMOTE & EasyOCR.\n\n` +
          `All repositories: [github.com/asmaalgarably](https://github.com/asmaalgarably)`,
        grounded: true
      };
    }

    // 14. Context Chunk Match
    if (retrievedChunks && retrievedChunks.length > 0 && retrievedChunks[0].similarity >= 0.08) {
      const extracted = retrievedChunks.map(c => `• **${c.section}:** ${c.snippet.replace(/\n+/g, ' ')}`).join("\n\n");
      if (isArabic) {
        return {
          answer: `إليك التفاصيل المتعلقة بسؤالك:\n\n${extracted}\n\nيسعدني تواصلك لأي استفسار إضافي: [asmaalgarably@gmail.com](mailto:asmaalgarably@gmail.com)`,
          grounded: true
        };
      }
      return {
        answer: `Here is the verified information regarding your question:\n\n${extracted}\n\nFeel free to reach out directly: [asmaalgarably@gmail.com](mailto:asmaalgarably@gmail.com)`,
        grounded: true
      };
    }

    // Default polite, concise fallback without GPA dumping
    if (isArabic) {
      return {
        answer: `أهلاً بك! أنا أسماء. يمكنك سؤالي عن أي من مشاريعي في الذكاء الاصطناعي (مثل **Nour.AI** أو **n8n Sales Agent** أو **Fatoorah AI**)، أو مجالات تخصصي، أو التواصل معي مباشرة عبر: [asmaalgarably@gmail.com](mailto:asmaalgarably@gmail.com)!`,
        grounded: false
      };
    }
    return {
      answer: `I don't have verified information regarding that specific inquiry in my portfolio knowledge base. Asma specializes in AI Applications, Autonomous AI Agents, and Enterprise RAG Architectures. You can ask me about **Nour.AI**, **Fatoorah AI**, or reach me directly at: [asmaalgarably@gmail.com](mailto:asmaalgarably@gmail.com)!`,
      grounded: false
    };
  }
}

// Export for ES modules and Node.js environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ServerlessRAGEngine, STOPWORDS };
}
