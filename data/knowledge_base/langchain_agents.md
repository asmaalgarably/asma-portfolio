# Project Case Study: AI-Agents (Multi-Step Reasoning Systems)

## Project Metadata
- **Project Name:** AI-Agents (Tool-Augmented Reasoning Systems)
- **Repository:** https://github.com/asmaalgarably/AI-Agents
- **Role:** AI Integration Engineer
- **Core Stack:** Python 3.11, LangChain, OpenAI / Anthropic APIs, SQL Database Tool, Custom API Toolkits, Pydantic.

## Executive Summary
A collection of autonomous AI agents utilizing the ReAct (Reasoning + Acting) and Plan-and-Solve patterns. The agents break down multi-step user questions, select appropriate computational tools (such as live database query engines, mathematical calculators, and web search wrappers), observe results, and synthesize verifiable conclusions.

## Key Architectures Implemented
1. **ReAct Loop Execution:**
   - The agent operates in an iterative loop:
     1. **Thought:** The model reasons about what information is missing.
     2. **Action:** The model picks a registered tool name (e.g. `sql_query_runner`, `calculator`).
     3. **Action Input:** The model supplies arguments strictly formatted to the tool's Pydantic schema.
     4. **Observation:** The tool executes in a sandboxed runtime and returns the output to the agent context.
     5. **Loop Termination:** The agent evaluates if the goal is satisfied; if so, outputs `Final Answer`.

2. **Custom Database Tool with Read-Only Sandboxing:**
   - Created a custom tool wrapping PostgreSQL / SQLite that inspects table schemas, generates compliant SQL queries, and executes them with strict read-only permissions (`SELECT` only, forbidding `DROP`, `DELETE`, `UPDATE`, or `ALTER`).
   - Limits result sets to prevent context window overflow.

3. **Context & Token Budgeting:**
   - Implemented `ConversationSummaryBufferMemory` which keeps recent turns verbatim while summarizing older exchanges to prevent token explosion during extended multi-step reasoning.

## Outcomes & Key Learnings
- Demonstrated how tool-augmented LLMs eliminate mathematical calculation errors and provide verifiable ground truth from private SQL databases.
- Established strict defensive programming around tool outputs to catch parsing errors and guide the agent back on track without crashing.
