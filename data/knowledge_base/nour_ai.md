# Project Case Study: Nour.AI

## Project Metadata
- **Project Name:** Nour.AI
- **Repository:** https://github.com/asmaalgarably/Nour.AI
- **Role:** Lead Architect & Developer
- **Core Stack:** Python 3.11, Django, Django REST Framework (DRF), OpenAI APIs, Vector Similarity Search, RAG Architecture, PostgreSQL, Redis, Server-Sent Events (SSE).

## Executive Summary
Nour.AI is a conversational web application designed to solve the critical flaw of standard LLM chatbots: hallucination and ignorance of proprietary organizational knowledge. Built on a rock-solid Django foundation, Nour.AI integrates an end-to-end Retrieval-Augmented Generation (RAG) pipeline allowing users to upload specialized documents and query them in natural language with strict provenance and source attribution.

## System Architecture & Data Flow
1. **Document Ingestion & Chunking:**
   - Ingests PDF, DOCX, and plain text documents.
   - Applies semantic chunking with overlapping windows (typically 400-600 tokens with a 50-token overlap) to preserve contextual boundaries across chunk splits.
   - Cleans markdown, strips boilerplates, and generates normalized metadata (source document ID, page number, heading hierarchy).

2. **Vector Embedding & Storage:**
   - Computes high-dimensional dense vector embeddings for each document chunk.
   - Stores normalized vectors alongside chunk text and metadata for fast similarity lookup.

3. **Hybrid Retrieval & Reranking:**
   - Implements Cosine Similarity vector retrieval paired with keyword search to catch specific technical terms and proper nouns.
   - Top-k candidate chunks are ranked by cosine similarity score (`cos_sim(q, c) = (q · c) / (||q|| * ||c||)`).
   - Only chunks exceeding a strict confidence threshold are admitted into the prompt context window.

4. **Prompt Engineering & Grounded Generation:**
   - Dynamically constructs a structured system prompt injecting the retrieved context chunks with explicit delimiters.
   - Enforces zero-hallucination guardrails: if the retrieved context does not contain the answer, the model is instructed to state that the information is absent rather than fabricating details.
   - Uses Server-Sent Events (SSE) to stream generated tokens to the front-end in real time.

## Key Technical Challenges & Solutions
- **Challenge: Context Window Token Bloat & Latency:**
  - *Problem:* Passing entire uploaded documents exceeded token budgets, spiked latency, and increased API costs.
  - *Solution:* Built dynamic chunk pruning and top-k cosine similarity filtering, reducing token overhead per query by 70% while improving response precision.
- **Challenge: Database Concurrency & Chat State:**
  - *Problem:* Managing asynchronous multi-turn conversations without locking database transactions.
  - *Solution:* Decoupled chat message persistence from LLM streaming via background task processing and optimized PostgreSQL indexing on session UUIDs.
