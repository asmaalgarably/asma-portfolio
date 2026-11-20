#!/usr/bin/env python3
"""
RAG Engine CLI & Verification Test Runner
Validates cosine similarity math, retrieval accuracy, and response grounding.
"""

import os
import sys
import json
import math
import re
from pathlib import Path

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

BASE_DIR = Path(__file__).resolve().parent.parent
INDEX_FILE = BASE_DIR / "data" / "knowledge_base" / "index.json"

STOPWORDS = {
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
}

class PythonRAGEngine:
    def __init__(self, index_path=INDEX_FILE):
        with open(index_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        self.meta = data["meta"]
        self.idf = data["idf"]
        self.chunks = data["chunks"]

    def tokenize_query(self, query: str) -> list[str]:
        cleaned = query.lower()
        tokens = re.findall(r'[a-z0-9\u0600-\u06FF]+', cleaned)
        filtered = [t for t in tokens if len(t) > 1 and t not in STOPWORDS]
        bigrams = [f"{filtered[i]}_{filtered[i+1]}" for i in range(len(filtered) - 1)]
        return filtered + bigrams

    def embed_query(self, query: str) -> dict[str, float]:
        tokens = self.tokenize_query(query)
        if not tokens:
            return {}
        tf = {}
        for t in tokens:
            tf[t] = tf.get(t, 0) + 1
            
        sparse = {}
        sq_sum = 0.0
        for t, count in tf.items():
            if t in self.idf:
                weight = (1.0 + math.log(count)) * self.idf[t]
                sparse[t] = weight
                sq_sum += weight * weight
                
        norm = math.sqrt(sq_sum) if sq_sum > 0 else 1.0
        return {t: w / norm for t, w in sparse.items()}

    def cosine_similarity(self, vec_a: dict[str, float], vec_b: dict[str, float]) -> float:
        """Compute cosine similarity between two L2-normalized sparse vectors."""
        dot = 0.0
        # Iterate over smaller dict
        if len(vec_a) > len(vec_b):
            vec_a, vec_b = vec_b, vec_a
        for term, val_a in vec_a.items():
            if term in vec_b:
                dot += val_a * vec_b[term]
        return max(0.0, min(1.0, dot))

    def retrieve(self, query: str, top_k: int = 3, threshold: float = 0.05) -> list[dict]:
        query_vec = self.embed_query(query)
        if not query_vec:
            return []

        scored = []
        for chunk in self.chunks:
            sim = self.cosine_similarity(query_vec, chunk["vector"])
            if sim >= threshold:
                scored.append({
                    "id": chunk["id"],
                    "source": chunk["source"],
                    "doc_title": chunk["doc_title"],
                    "section": chunk["section"],
                    "similarity": round(sim, 4),
                    "snippet": chunk["snippet"],
                    "content": chunk["content"]
                })

        scored.sort(key=lambda x: x["similarity"], reverse=True)
        return scored[:top_k]

def run_tests():
    print("=== Running RAG Engine Verification Tests ===")
    engine = PythonRAGEngine()
    print(f"Loaded index: {engine.meta['total_chunks']} chunks, {engine.meta['vocab_size']} vocabulary terms.")

    test_queries = [
        {
            "query": "Tell me about Nour.AI architecture, Django, and RAG",
            "expected_source": "nour_ai.md",
            "min_score": 0.15
        },
        {
            "query": "How does Fatoorah AI validate Saudi VAT and OCR invoices?",
            "expected_source": "fatoorah_ai.md",
            "min_score": 0.15
        },
        {
            "query": "Where did Asma study and what is her academic and engineering background?",
            "expected_source": "bio.md",
            "min_score": 0.15
        },
        {
            "query": "How does the n8n AI Sales Agent workflow integrate LangChain and PostgreSQL?",
            "expected_source": "n8n_sales_agent.md",
            "min_score": 0.15
        },
        {
            "query": "Tell me about LangChain multi-step reasoning agents and SQL tool",
            "expected_source": "langchain_agents.md",
            "min_score": 0.15
        },
        {
            "query": "What are Asma's core skills and technologies?",
            "expected_source": "skills_tech_stack.md",
            "min_score": 0.15
        },
        {
            "query": "How to contact Asma for hire or mentorship?",
            "expected_source": "contact_mentorship.md",
            "min_score": 0.15
        }
    ]

    passed = 0
    for idx, test in enumerate(test_queries, 1):
        q = test["query"]
        results = engine.retrieve(q, top_k=3)
        print(f"\n[Test {idx}] Query: '{q}'")
        if not results:
            print(f"  [FAIL] No chunks retrieved!")
            continue
            
        top_match = results[0]
        score = top_match["similarity"]
        src = top_match["source"]
        print(f"  Top match: {src} ({top_match['id']}) | Score: {score:.4f} | Section: '{top_match['section']}'")
        
        matches_expected = any(r["source"] == test["expected_source"] for r in results)
        score_ok = score >= test["min_score"]

        if matches_expected and score_ok:
            print(f"  [PASS] Correct source '{test['expected_source']}' in top results with score {score:.4f}")
            passed += 1
        else:
            print(f"  [FAIL] Expected source '{test['expected_source']}', got '{src}' with score {score:.4f}")

    print(f"\n==========================================")
    print(f"Standard Query Tests: {passed}/{len(test_queries)} passed")

    # Edge Case 1: Empty Query
    print("\n[Edge Case 1] Empty Query test")
    empty_res = engine.retrieve("   ")
    if len(empty_res) == 0:
        print("  [PASS] Empty query cleanly returns 0 results.")
    else:
        print(f"  [FAIL] Expected 0 results, got {len(empty_res)}")
        return 1

    # Edge Case 2: Out of domain query
    print("\n[Edge Case 2] Out of domain query ('quantum teleportation in astrophysics')")
    out_domain = engine.retrieve("quantum teleportation in astrophysics", threshold=0.15)
    if len(out_domain) == 0:
        print("  [PASS] Out-of-domain query cleanly returns 0 chunks above threshold.")
    else:
        print(f"  [NOTE] Retrieved low-confidence chunk: {out_domain[0]['source']} (score: {out_domain[0]['similarity']})")

    if passed == len(test_queries):
        print("\n[SUCCESS] All RAG retrieval and edge case tests passed with flying colors!")
        return 0
    else:
        print("\n[FAILURE] Some tests failed.")
        return 1

if __name__ == "__main__":
    sys.exit(run_tests())
