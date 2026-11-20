# Autonomous AI & Cybersecurity Intelligence Agent

## Overview & Architecture
The Autonomous AI & Cybersecurity Intelligence Agent is a production-grade autonomous agent architected by Asma Al-Garably using LangGraph and Google Gemini 2.5 Flash. It continuously ingests real-time threat intelligence from cybersecurity feeds (The Hacker News, Hacker News AI) and 2026 NVD vulnerability records, subjects incoming payloads to rigorous multi-stage reasoning and validation, translates technical summaries into precise technical Arabic, and dispatches automated HTML intelligence briefings to subscribers every morning via GitHub Actions.

## Key Engineering Innovations
- **Indirect Prompt Injection Defense**: Protects against malicious prompts embedded in external RSS feeds and NVD vulnerability descriptions by isolating all untrusted data strictly within `<untrusted_data>` XML containment boundaries.
- **Enforced Chain-of-Thought (CoT) via Pydantic**: Structured outputs enforce that the `chain_of_thought` reasoning trace is evaluated before the final `severity` classification, preventing heuristic hallucinations.
- **Self-Consistency Majority Voting (3-Pass Verification)**: Any threat or CVE identified as Critical automatically triggers a 3-pass majority-voting loop at temperature 0.7 to verify technical impact and eliminate false positives.
- **Production CI/CD Automation**: Fully orchestrated via GitHub Actions scheduled cron runners, executing daily without manual intervention or server maintenance.

## Tech Stack & Specifications
- **Language & Frameworks**: Python 3.11, LangGraph, Google Gemini 2.5 Flash, Pydantic v2
- **Data Intake**: NVD API (National Vulnerability Database), RSS Parsers, Structured JSON Schemas
- **Delivery & Orchestration**: GitHub Actions CI/CD, Automated SMTP HTML Email Briefing Engine
- **GitHub Repository**: https://github.com/asmaalgarably/AI-security-agent
