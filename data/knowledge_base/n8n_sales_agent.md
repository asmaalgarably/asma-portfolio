# Project Case Study: n8n AI Sales Agent

## Project Metadata
- **Project Name:** n8n Autonomous AI Sales Agent
- **Repository:** https://github.com/asmaalgarably/n8n-ai-sales-agent
- **Role:** AI Pipeline Architect
- **Core Stack:** n8n Workflow Automation, OpenAI API (Function Calling & Structured Outputs), PostgreSQL, Webhooks, Telegram/Slack Notifications.

## Executive Summary
An autonomous sales development pipeline built using n8n and OpenAI. The system listens for inbound prospect inquiries, qualifies leads through structured conversational evaluation, updates CRM records in PostgreSQL, and alerts sales executives for high-value enterprise prospects.

## Architecture & Workflow Phases
1. **Inbound Trigger:**
   - Webhook trigger connected to website contact forms and messaging channels.
   - Parses prospect identity, company size, stated problem, and initial budget.

2. **LLM Function Calling & Intent Extraction:**
   - The workflow invokes an OpenAI model configured with JSON schema function calling.
   - Evaluates prospect intent, budget readiness, urgency, and technical fit against defined ICP (Ideal Customer Profile) metrics.
   - Extracts structured parameters: `qualification_tier` (Tier 1: Enterprise, Tier 2: Mid-market, Tier 3: Low priority), `recommended_next_step`, and `risk_factors`.

3. **Persistent State Management:**
   - Inserts and updates conversation history and prospect status in a PostgreSQL database.
   - Tracks session states to prevent duplicate replies or contradictory qualification decisions.

4. **Dynamic Escalation & Notification:**
   - If `qualification_tier == "Enterprise"`, dispatches immediate alerts to team communication channels (Slack/Telegram) with a pre-drafted personalized discovery brief.
   - For lower tiers, automatically schedules an asynchronous email follow-up sequence with relevant whitepapers and case studies.

## Key Technical Decisions
- **Decoupled Low-Code Engine with High-Code AI:** Using n8n provided visual observability, simple error retry loops, and rapid iteration of workflow logic without sacrificing Python scriptability.
- **Strict JSON Schema Enforcement:** Guaranteed 0% formatting errors when writing lead attributes into the relational PostgreSQL database.
