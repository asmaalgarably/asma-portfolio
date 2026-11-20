# Project Case Study: n8n AI Sales Agent

## Project Metadata
- **Project Name:** n8n AI Sales Agent
- **Repository:** https://github.com/asmaalgarably/n8n-ai-sales-agent
- **Role:** AI Pipeline & Automation Architect
- **Core Stack:** n8n Workflow Automation, LangChain Tool Agent, OpenAI Chat Model, Window Buffer Memory, PostgreSQL (SQL Query Tool).

## Executive Summary
An autonomous sales chat assistant built using n8n and LangChain. The workflow receives customer chat queries, utilizes an OpenAI-powered agent to reason over prospect intent, constructs dynamic read-only PostgreSQL queries over product and sales tables, and returns clean, structured information in real-time.

## Architecture & Workflow Phases
1. **Chat Message Intake:**
   - Native n8n Chat Trigger (`When chat message received`) listening for incoming customer queries.
   - Forwards conversation history and current user message to the LangChain Agent.

2. **LangChain Tool Agent & Memory:**
   - The central AI Agent node leverages a Window Buffer Memory to maintain context across multi-turn exchanges.
   - Connected to OpenAI Chat Model (GPT-4o Mini) for intent understanding, query decomposition, and conversational synthesis.

3. **Dynamic PostgreSQL Query Tool:**
   - Uses n8n's PostgreSQL tool node to query product catalog and sales data in real time.
   - Enforces read-only SELECT security to prevent unauthorized data mutation.
   - Transforms raw database rows into readable, tailored sales recommendations for the user.

## Key Technical Decisions
- **LangChain Node Integration in n8n:** Combines visual workflow orchestration with modular agent components (LLM, Memory, Tools).
- **Read-Only Database Safety:** Strict SQL permissions ensure zero risk of accidental table alteration or data leakage while allowing real-time product lookup.
