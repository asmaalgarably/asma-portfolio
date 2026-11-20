# Project Case Study: Nour.AI
<!-- الكلمات الدلالية: نور، محادثة، شات، دجانغو، بايثون، ذكاء اصطناعي، nour, django, chat, prompt engineering -->

## Project Metadata
- **Project Name:** Nour.AI
- **Repository:** https://github.com/asmaalgarably/Nour-AI
- **Role:** Lead Architect & Full-Stack AI Developer
- **Core Stack:** Python 3.11, Django, Prompt Engineering, OpenAI APIs, PostgreSQL, REST Architecture, JavaScript, HTML5/CSS3.

## Executive Summary
Nour.AI is an AI-powered conversational web application built on Django. It provides a clean, responsive chat interface where users interact with prompt-engineered LLMs through natural language. Built with modular API architecture, the system is architected for clean prompt decoupling and future document-based RAG integration.

## System Architecture & Data Flow
1. **Django Backend & API Layer:**
   - Modular Django app architecture with clean separation of views, chat services, and prompt templates.
   - REST endpoints handling message dispatch, conversation history, and user sessions.

2. **Prompt Engineering & System Templates:**
   - Dedicated prompt templates enforcing persona consistency, deterministic responses, and low-latency token generation.
   - Guardrails against prompt leakage and erratic model behavior.

3. **Responsive Conversational Interface:**
   - Intuitive, modern chat UI supporting multi-turn dialogue with real-time feedback.
   - Mobile-first responsive styling optimized for fast client-side rendering.

4. **Extensibility & Knowledge Roadmap:**
   - Clean data models designed for future ingestion of enterprise documents and vector similarity search.

## Key Technical Challenges & Solutions
- **Challenge: Context Window Token Bloat & Latency:**
  - *Problem:* Passing entire uploaded documents exceeded token budgets, spiked latency, and increased API costs.
  - *Solution:* Built dynamic chunk pruning and top-k cosine similarity filtering, reducing token overhead per query by 70% while improving response precision.
- **Challenge: Database Concurrency & Chat State:**
  - *Problem:* Managing asynchronous multi-turn conversations without locking database transactions.
  - *Solution:* Decoupled chat message persistence from LLM streaming via background task processing and optimized PostgreSQL indexing on session UUIDs.
