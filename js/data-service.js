/**
 * Data Service: Provides verified structured metadata for Asma's portfolio,
 * case studies, and skills hierarchy.
 */

const PortfolioData = {
  profile: {
    name: "Asma Al-Garably",
    nameArabic: "أسماء الغرابلي",
    title: "AI Integration Engineer & Django Developer",
    location: "Gaza, Palestine",
    bio: "Computer Science graduate with AI/ML specialization from Al-Aqsa University. Specializes in building deterministic, low-latency LLM applications, embedded RAG pipelines, and enterprise Django REST backends.",
    github: "https://github.com/asmaalgarably",
    linkedin: "https://www.linkedin.com/in/asma-algarably",
    email: "asma.algarably@example.com",
    availability: "Available for worldwide remote roles & AI consulting"
  },

  projects: [
    {
      id: "nour-ai",
      title: "Nour.AI",
      subtitle: "Conversational RAG Web Platform",
      category: "ai-rag",
      featured: true,
      github: "https://github.com/asmaalgarably/Nour.AI",
      tagline: "End-to-end RAG architecture on Django eliminating LLM hallucination through strict vector grounding.",
      tags: ["Python", "Django", "DRF", "OpenAI API", "RAG", "PostgreSQL", "Redis", "SSE"],
      metrics: [
        { label: "Token Overhead Reduction", value: "70%" },
        { label: "Retrieval Latency", value: "< 85ms" },
        { label: "Hallucination Rate", value: "0% Grounded" }
      ],
      description: "A production-ready conversational web application built to solve the fundamental flaw of LLMs: hallucinations and lack of domain-specific proprietary knowledge. Ingests enterprise documents, computes semantic embeddings, retrieves relevant chunks via Cosine Similarity, and streams verifiable responses via Server-Sent Events (SSE).",
      architecture: [
        "Semantic chunking with 400-600 token windows and 50-token overlap.",
        "Cosine similarity candidate ranking combined with confidence thresholds.",
        "Token budgeting layer preventing prompt context overflow.",
        "Django REST Framework backend with Redis-backed streaming responses."
      ]
    },
    {
      id: "fatoorah-ai",
      title: "Fatoorah AI (InvoiceX)",
      subtitle: "Saudi ZATCA Invoice Intake & RPA",
      category: "automation",
      featured: true,
      github: "https://github.com/asmaalgarably",
      tagline: "AI-driven invoice intake and audit engine validating Saudi ZATCA 15% VAT and injecting data via UiPath RPA.",
      tags: ["Python", "OpenCV", "Tesseract OCR", "ZATCA VAT", "UiPath RPA", "REST APIs"],
      metrics: [
        { label: "Extraction Accuracy", value: "98.4%" },
        { label: "Cycle Time Reduction", value: "85%" },
        { label: "Tax Discrepancies", value: "0% Error" }
      ],
      description: "Designed for Saudi and Gulf enterprise compliance. Automatically ingests unstructured scanned invoices, performs OpenCV image enhancement, extracts line items with bilingual OCR, mathematically validates 15% VAT calculations, and dispatches data to ERP systems using unattended UiPath bots.",
      architecture: [
        "OpenCV preprocessing: grayscale, adaptive binarization, and deskewing.",
        "Bilingual Arabic/English OCR using Tesseract and LLM JSON schema extraction.",
        "Deterministic Python audit engine: Subtotal * 0.15 == VAT verification.",
        "UiPath unattended RPA automation directly posting to accounts payable ledger."
      ]
    },
    {
      id: "n8n-sales-agent",
      title: "n8n AI Sales Agent",
      subtitle: "Autonomous Lead Qualification",
      category: "ai-rag",
      featured: true,
      github: "https://github.com/asmaalgarably/n8n-ai-sales-agent",
      tagline: "Autonomous sales pipeline orchestrating OpenAI function calling, PostgreSQL state, and webhook escalations.",
      tags: ["n8n", "OpenAI API", "PostgreSQL", "Webhooks", "Function Calling"],
      metrics: [
        { label: "Lead Response Time", value: "< 3 sec" },
        { label: "Schema Precision", value: "100%" },
        { label: "Automation Ratio", value: "92%" }
      ],
      description: "Autonomous workflow pipeline that receives prospect inquiries, assesses buyer intent and budget via LLM function calling, updates relational lead records in PostgreSQL, and alerts human executives for high-value enterprise accounts.",
      architecture: [
        "Event-driven webhook intake pipeline with payload normalization.",
        "OpenAI function calling with strict JSON schema definitions for lead scoring.",
        "Relational state tracking and conversation audit trail in PostgreSQL.",
        "Automated tier-based escalation (Slack alerts for Tier 1, nurture emails for Tier 3)."
      ]
    },
    {
      id: "langchain-agents",
      title: "AI-Agents (Tool-Use)",
      subtitle: "Multi-Step Reasoning Systems",
      category: "ai-rag",
      featured: true,
      github: "https://github.com/asmaalgarably/AI-Agents",
      tagline: "Multi-step reasoning agents utilizing ReAct patterns and sandboxed SQL database query tools.",
      tags: ["LangChain", "Python", "ReAct Pattern", "SQL Tools", "Pydantic"],
      metrics: [
        { label: "Reasoning Steps", value: "Multi-turn" },
        { label: "DB Query Safety", value: "Read-only" },
        { label: "Context Window", value: "Buffer Managed" }
      ],
      description: "Implements ReAct (Reasoning + Acting) cycles with tool selection. Agents autonomously break down complex multi-step analytical questions, safely query relational databases, verify numeric answers, and explain intermediate reasoning.",
      architecture: [
        "Iterative Thought -> Action -> Observation -> Final Answer execution loop.",
        "Custom SQL database tool with strict read-only permissions and row limit guards.",
        "ConversationSummaryBufferMemory preventing prompt bloat during lengthy sessions.",
        "Defensive error handling around tool parsing exceptions."
      ]
    },
    {
      id: "ml-predictive-pipelines",
      title: "Predictive Analytics Pipelines",
      subtitle: "Machine Learning & Feature Engineering",
      category: "backend",
      featured: false,
      github: "https://github.com/asmaalgarably",
      tagline: "End-to-end predictive modeling pipelines developed during CodeAlpha & FlyRank engineering internships.",
      tags: ["Python", "Scikit-Learn", "Pandas", "NumPy", "Predictive Modeling"],
      metrics: [
        { label: "Cross-Validation", value: "5-Fold" },
        { label: "Feature Pipeline", value: "Automated" },
        { label: "Model Metrics", value: "F1 / ROC-AUC" }
      ],
      description: "End-to-end predictive machine learning pipelines focusing on tabular data preprocessing, categorical feature encoding, outlier removal, cross-validation, and production classification models.",
      architecture: [
        "Automated data cleaning and missing value imputation pipelines.",
        "Feature importance analysis using tree-based ensemble models.",
        "Hyperparameter tuning with grid search and k-fold cross-validation."
      ]
    }
  ],

  experience: [
    {
      period: "2023 - Present",
      role: "AI Integration Engineer & Django Developer",
      company: "BasiraLens",
      location: "Remote",
      highlights: [
        "Architected production Django and Django REST Framework endpoints for stateful AI interactions.",
        "Designed and implemented embedded RAG pipelines integrating vector similarity search with structured document stores.",
        "Enforced strict JSON schema boundaries around LLM outputs to eliminate hallucinations.",
        "Optimized PostgreSQL relational schemas and query latency for concurrent user sessions."
      ]
    },
    {
      period: "2023 - Present",
      role: "Technical Mentor",
      company: "Gaza Tech Mentorship Programs",
      location: "Gaza, Palestine",
      highlights: [
        "Mentored junior developers and university students in Python, Django, and Git best practices.",
        "Conducted code review sessions and architectural design walkthroughs.",
        "Empowered local talent with hands-on skills in applied AI and modern web engineering."
      ]
    },
    {
      period: "2023",
      role: "Machine Learning Intern",
      company: "CodeAlpha & FlyRank",
      location: "Remote",
      highlights: [
        "Developed supervised classification and regression pipelines with Scikit-Learn and Pandas.",
        "Engineered domain-specific features and evaluated models using ROC-AUC, precision-recall, and F1 scores.",
        "Created reproducible Jupyter analysis workflows and clean production scripts."
      ]
    }
  ],

  education: {
    institution: "Al-Aqsa University",
    degree: "Bachelor of Science in Computer Science",
    specialization: "Artificial Intelligence & Machine Learning (AI/ML)",
    status: "Graduated with Honors",
    highlights: [
      "Specialized coursework in Machine Learning, Natural Language Processing, and Algorithms.",
      "Extensive capstone research in practical vector representations and conversational AI.",
      "Active participant in collegiate programming competitions and algorithmic problem solving."
    ]
  },

  skills: [
    {
      category: "AI & LLM Systems",
      items: [
        { name: "RAG Architecture", level: "Expert", desc: "Chunking, vector indexing, context management" },
        { name: "Vector Similarity", level: "Expert", desc: "Cosine similarity, sparse/dense embeddings" },
        { name: "Prompt Engineering", level: "Expert", desc: "Few-shot, JSON schemas, defensive guardrails" },
        { name: "LangChain", level: "Advanced", desc: "ReAct agents, tool integration, memory buffers" },
        { name: "LLM APIs", level: "Expert", desc: "OpenAI, Anthropic Claude, Gemini, function calling" },
        { name: "Computer Vision & OCR", level: "Advanced", desc: "OpenCV preprocessing, Tesseract OCR" }
      ]
    },
    {
      category: "Backend & Web Architecture",
      items: [
        { name: "Python", level: "Expert", desc: "Advanced asynchronous, typing, OOP, algorithms" },
        { name: "Django & DRF", level: "Expert", desc: "REST APIs, ORM optimization, auth, middleware" },
        { name: "Server-Sent Events (SSE)", level: "Advanced", desc: "Real-time token streaming architectures" },
        { name: "API Security", level: "Advanced", desc: "JWT, CORS policies, rate limiting, validation" }
      ]
    },
    {
      category: "Databases & Caching",
      items: [
        { name: "PostgreSQL", level: "Advanced", desc: "Schema design, indexing, JSONB, query tuning" },
        { name: "Redis", level: "Intermediate", desc: "In-memory caching, message queues, sessions" },
        { name: "SQLite", level: "Advanced", desc: "Embedded stores, lightweight persistence" }
      ]
    },
    {
      category: "Automation & RPA",
      items: [
        { name: "n8n", level: "Advanced", desc: "Webhook workflows, conditional branching, LLM nodes" },
        { name: "UiPath", level: "Advanced", desc: "Unattended robots, ERP automation, exception handling" },
        { name: "Webhooks", level: "Expert", desc: "Event-driven inter-system data synchronization" }
      ]
    },
    {
      category: "DevOps & Tooling",
      items: [
        { name: "Git & GitHub", level: "Expert", desc: "Branching strategies, PR reviews, CI/CD actions" },
        { name: "Linux / Bash", level: "Intermediate", desc: "Server environments, scripting, deployment" },
        { name: "Pydantic", level: "Advanced", desc: "Deterministic schema validation and data parsing" }
      ]
    }
  ]
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PortfolioData };
}
