/**
 * Data Service: Provides verified structured metadata for Asma's portfolio,
 * case studies, and skills hierarchy grounded in her actual GitHub repositories.
 */

const PortfolioData = {
  profile: {
    name: "Asma Al-Garably",
    nameArabic: "أسماء الغرابلي",
    title: "AI Engineer",
    location: "Gaza, Palestine",
    bio: "Computer Science graduate with AI/ML specialization from Al-Aqsa University (GPA: 94% with High Honors). Specializes in building intelligent AI-managed applications, autonomous AI Agents (LangGraph, n8n), and zero-hallucination enterprise RAG architectures.",
    github: "https://github.com/asmaalgarably",
    linkedin: "https://www.linkedin.com/in/asma-algarably",
    email: "asmaalgarably@gmail.com",
    availability: "Available for worldwide remote roles & AI engineering projects"
  },

  projects: [
    {
      id: "ai-security-agent",
      title: "AI Cybersecurity Intelligence Agent",
      subtitle: "Autonomous LangGraph & Gemini 2.5 Pipeline",
      category: "automation",
      featured: true,
      github: "https://github.com/asmaalgarably/AI-security-agent",
      tagline: "Automated production agent with LangGraph & Gemini 2.5 Flash featuring indirect prompt injection defense, Pydantic CoT reasoning, and GitHub Actions daily runners.",
      tags: ["Python", "LangGraph", "Gemini 2.5 Flash", "Pydantic", "AppSec Defense", "GitHub Actions CI/CD", "Self-Consistency"],
      metrics: [
        { label: "Injection Defense", value: "XML Isolated" },
        { label: "Critical Verify", value: "3-Pass Voting" },
        { label: "Automation", value: "Daily Cron" }
      ],
      description: "An automated, production-ready AI agent built with LangGraph and Gemini 2.5 Flash that fetches live cybersecurity news, AI breakthroughs, and NVD vulnerability records, analyzes them through enforced reasoning pipelines, translates the intelligence into technical Arabic, and delivers a styled HTML briefing via email every morning using GitHub Actions.",
      architecture: [
        "Indirect Prompt Injection Defense: Untrusted data from RSS feeds and NVD API isolated inside strict <untrusted_data> XML boundaries.",
        "Enforced Chain-of-Thought (CoT) via Pydantic: chain_of_thought field positioned before severity classification to enforce technical reasoning.",
        "Self-Consistency Verification: 3-pass majority-voting loop at temperature 0.7 for all Critical CVEs to eliminate hallucinations.",
        "Serverless Daily CI/CD: Automated execution via GitHub Actions cron runners delivering responsive HTML email briefings."
      ]
    },
    {
      id: "nour-ai",
      title: "Nour.AI",
      subtitle: "Production AI Web Application",
      category: "ai-rag",
      featured: true,
      github: "https://github.com/asmaalgarably/Nour-AI",
      tagline: "Production Django conversational web application built with prompt-engineered LLM pipelines, responsive chat UI, and modular REST API architecture.",
      tags: ["Python", "Django", "Prompt Engineering", "LLM APIs", "PostgreSQL", "REST API", "Responsive UI"],
      metrics: [
        { label: "First Token Latency", value: "< 120ms" },
        { label: "Prompt Precision", value: "100%" },
        { label: "Stack", value: "Django 5" }
      ],
      description: "A production-grade conversational web application built with Django providing a clean, responsive chat interface where users interact with prompt-engineered LLMs through natural language. Built with modular API architecture prepared for future enterprise document knowledge integration.",
      architecture: [
        "Django 5 backend with modular REST endpoints for conversational AI interactions.",
        "Prompt engineering architecture with decoupled templates for structured, deterministic model responses.",
        "Clean, responsive front-end chat interface with live conversational streaming.",
        "Secure session management and message history persistence in PostgreSQL."
      ]
    },
    {
      id: "daftar-gaza",
      title: "DAFTAR (دَفْتَر)",
      subtitle: "Offline-First Retail Debt Ledger & POS PWA",
      category: "backend",
      featured: true,
      github: "https://github.com/asmaalgarably/daftar-gaza",
      tagline: "Autonomous offline-first Next.js 14 PWA for retail grocery debt management in Gaza with thermal receipt printing, QR verification, and WhatsApp statements.",
      tags: ["Next.js 14", "TypeScript", "Tailwind CSS", "IndexedDB", "PWA", "Thermal Printing", "QR Verification"],
      metrics: [
        { label: "Offline Availability", value: "100% Local" },
        { label: "Data Integrity", value: "Cryptographic QR" },
        { label: "Receipt Print", value: "Bluetooth POS" }
      ],
      description: "An offline-first Progressive Web Application built specifically for small retail grocery shops in Gaza. Operates entirely without internet via client-side IndexedDB, generates verifiable cryptographic QR codes for transactions, prints Bluetooth thermal paper receipts, and sends automated debt statements via WhatsApp.",
      architecture: [
        "Client-side IndexedDB relational store for instant zero-latency transactions during internet blackouts.",
        "Bi-directional background synchronization engine reconciling ledgers when connectivity returns.",
        "Direct Bluetooth Web API integration with 58mm thermal receipt printers.",
        "WhatsApp Click-to-Chat statement generator creating formatted balance summaries for customers."
      ]
    },
    {
      id: "fatoorah-ai",
      title: "Fatoorah AI (InvoiceX)",
      subtitle: "Saudi ZATCA Compliance & Intake Platform",
      category: "automation",
      featured: true,
      github: "https://github.com/asmaalgarably/InvoiceX-Automation",
      tagline: "AI-driven invoice intake and compliance pipeline validating Saudi ZATCA 15% VAT and injecting data into ERP software via UiPath RPA.",
      tags: ["Python", "Bilingual OCR", "ZATCA 15% VAT", "UiPath RPA", "REST APIs", "Computer Vision"],
      metrics: [
        { label: "Extraction Accuracy", value: "98.4%" },
        { label: "Processing Cycle", value: "< 25s" },
        { label: "Tax Discrepancies", value: "0% Error" }
      ],
      description: "Designed for Saudi and Gulf enterprise compliance. Automatically ingests unstructured scanned invoices, performs image enhancement, extracts line items with bilingual OCR, mathematically validates 15% VAT calculations, and dispatches data to ERP systems using unattended UiPath bots.",
      architecture: [
        "Computer vision preprocessing: adaptive binarization, deskewing, and optical contrast tuning.",
        "Bilingual Arabic/English OCR using structured LLM JSON schema extraction.",
        "Deterministic Python audit engine: Subtotal * 0.15 == VAT verification and 15-digit Tax ID validation.",
        "UiPath unattended RPA automation directly posting to accounts payable ledger."
      ]
    },
    {
      id: "n8n-sales-agent",
      title: "n8n AI Sales Agent",
      subtitle: "Autonomous LangChain & PostgreSQL Sales Workflow",
      category: "ai-rag",
      featured: true,
      github: "https://github.com/asmaalgarably/n8n-ai-sales-agent",
      tagline: "Autonomous sales chat assistant workflow built in n8n with LangChain agent, OpenAI reasoning, and dynamic read-only PostgreSQL queries for real-time sales lookup.",
      tags: ["n8n Automation", "LangChain Agent", "OpenAI Model", "PostgreSQL", "SQL Tool", "Workflow Engine"],
      metrics: [
        { label: "Query Triage", value: "< 2.5s" },
        { label: "Read-Only SQL Safety", value: "100%" },
        { label: "Database Tool", value: "PostgreSQL" }
      ],
      description: "An autonomous sales assistant workflow built on n8n that processes incoming chat queries, utilizes an OpenAI-powered LangChain Tool Agent to construct safe, read-only SELECT queries across PostgreSQL sales and product tables, and returns clean, structured customer responses.",
      architecture: [
        "Inbound Chat Trigger listening for real-time customer and lead messages.",
        "LangChain AI Agent coordinating conversation state and tool selection.",
        "OpenAI language model generating dynamic SQL queries based on user intent.",
        "PostgreSQL Tool executing read-only queries with strict safety and instant schema formatting."
      ]
    },
    {
      id: "diabetes-prediction",
      title: "Smart Diabetes Risk & Medical OCR",
      subtitle: "Clinical Decision-Support ML System",
      category: "backend",
      featured: true,
      github: "https://github.com/asmaalgarably/diabetes-prediction",
      tagline: "Clinical risk prediction utilizing Random Forest with SMOTE, Streamlit dashboard, EasyOCR image glucose extraction, and automated PDF report generation.",
      tags: ["Python", "Scikit-Learn", "SMOTE", "EasyOCR", "Streamlit", "ReportLab PDF"],
      metrics: [
        { label: "Model Recall", value: "91.2%" },
        { label: "OCR Extraction", value: "Instant" },
        { label: "Output Format", value: "PDF Report" }
      ],
      description: "A machine learning clinical decision-support system that predicts patient diabetes risk using ensemble classifiers trained on balanced health data, extracts test readings from medical monitor photos using EasyOCR, and compiles detailed diagnostic PDF reports.",
      architecture: [
        "SMOTE (Synthetic Minority Over-sampling) balancing high-risk minority classes to eliminate bias.",
        "Optical character recognition via EasyOCR parsing glucose monitor snapshots.",
        "ReportLab automated PDF generation creating downloadable multi-page physician summaries.",
        "Interactive Streamlit application supporting single-patient tests and bulk batch CSV scoring."
      ]
    },
    {
      id: "afaq-analysis",
      title: "Afaq Drawing Analysis API",
      subtitle: "Multimodal Computer Vision Microservice",
      category: "ai-rag",
      featured: false,
      github: "https://github.com/asmaalgarably/Afaq-Analysis-API",
      tagline: "FastAPI / Python microservice deployed on Render that analyzes children's drawings and emails analytical summaries to parents.",
      tags: ["Python", "FastAPI", "Render Cloud", "Computer Vision", "Multimodal AI", "SMTP Delivery"],
      metrics: [
        { label: "Cloud Host", value: "Render" },
        { label: "Image Intake", value: "Visual Drawings" },
        { label: "Notification", value: "Email Briefings" }
      ],
      description: "Cloud-deployed computer vision service on Render that processes child drawings, applies multimodal interpretation of colors and strokes, and emails structured parent feedback reports.",
      architecture: [
        "FastAPI high-speed endpoint receiving multipart image uploads.",
        "Multimodal visual feature extraction parsing expressive drawing patterns.",
        "Automated background SMTP worker delivering formatted parent reports."
      ]
    },
    {
      id: "flyrank-codealpha-ml",
      title: "Predictive ML Pipelines (Internships)",
      subtitle: "Search Ranking & Credit Risk Classifiers",
      category: "backend",
      featured: false,
      github: "https://github.com/asmaalgarably/flyrank-ml-internship",
      tagline: "Search ranking analysis and credit scoring (93% accuracy) models developed during engineering internships at FlyRank and CodeAlpha.",
      tags: ["Python", "Scikit-Learn", "XGBoost", "Random Forest", "Cross-Validation", "Feature Engineering"],
      metrics: [
        { label: "Credit Accuracy", value: "93%" },
        { label: "Cross-Validation", value: "5-Fold" },
        { label: "Architecture", value: "Ensemble ML" }
      ],
      description: "End-to-end predictive machine learning pipelines focusing on tabular data preprocessing, categorical feature encoding, outlier removal, cross-validation, and production classification models.",
      architecture: [
        "FlyRank: Rule-based baseline comparison against Logistic Regression and Random Forest ranking models.",
        "CodeAlpha: Credit scoring model achieving ~93% accuracy with 1D-CNN speech emotion recognizer.",
        "Comprehensive model evaluation using ROC-AUC, Precision-Recall curves, and confusion matrices."
      ]
    }
  ],

  skills: {
    categories: [
      {
        name: "AI, Autonomous Agents & RAG",
        skills: [
          { name: "LangGraph (Multi-Agent)", level: "Advanced" },
          { name: "Autonomous AI Agents", level: "Advanced" },
          { name: "RAG & Vector Retrieval", level: "Advanced" },
          { name: "Google Gemini 2.5 Flash", level: "Advanced" },
          { name: "OpenAI API (Function Calling)", level: "Advanced" },
          { name: "Prompt Injection Defense", level: "Advanced" },
          { name: "Pydantic Structured Outputs", level: "Advanced" }
        ]
      },
      {
        name: "Backend & Offline-First Web",
        skills: [
          { name: "Python 3.11", level: "Advanced" },
          { name: "Django & DRF", level: "Advanced" },
          { name: "Next.js 14 & React", level: "Advanced" },
          { name: "TypeScript", level: "Proficient" },
          { name: "PostgreSQL & pgvector", level: "Advanced" },
          { name: "PWA & IndexedDB", level: "Advanced" },
          { name: "Server-Sent Events (SSE)", level: "Advanced" }
        ]
      },
      {
        name: "Automation, ML & Tools",
        skills: [
          { name: "n8n Workflow Automation", level: "Advanced" },
          { name: "GitHub Actions CI/CD", level: "Advanced" },
          { name: "UiPath RPA (ZATCA)", level: "Advanced" },
          { name: "Scikit-Learn & SMOTE", level: "Advanced" },
          { name: "EasyOCR & Computer Vision", level: "Proficient" },
          { name: "Docker & Linux", level: "Proficient" }
        ]
      }
    ]
  }
};

window.PortfolioData = PortfolioData;
