#!/usr/bin/env python3
"""
RAG Knowledge Base Indexer
Processes markdown documents in data/knowledge_base/, chunks them,
builds a normalized vector space representation, and outputs index.json
for zero-latency serverless/client-side semantic retrieval.
"""

import os
import re
import math
import json
import glob
import sys
from pathlib import Path

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent
KB_DIR = BASE_DIR / "data" / "knowledge_base"
OUTPUT_INDEX = KB_DIR / "index.json"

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

def clean_text(text: str) -> str:
    """Strip markdown headers, asterisks, links, and normalize whitespace."""
    # Remove code blocks
    text = re.sub(r'```[\s\S]*?```', '', text)
    # Remove markdown link formatting [text](url) -> text
    text = re.sub(r'\[([^\]]+)\]\([^\)]+\)', r'\1', text)
    # Remove bold, italics, inline code
    text = re.sub(r'[*_`#>-]', ' ', text)
    # Normalize whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def tokenize(text: str) -> list[str]:
    """Tokenize text into lowercase alpha-numeric terms and domain n-grams."""
    cleaned = text.lower()
    # Extract alpha-numeric tokens
    tokens = re.findall(r'[a-z0-9\u0600-\u06FF]+', cleaned)
    
    # Filter stopwords and very short tokens
    filtered = [t for t in tokens if len(t) > 1 and t not in STOPWORDS]
    
    # Generate key 2-grams for high semantic precision
    bigrams = []
    for i in range(len(filtered) - 1):
        bigrams.append(f"{filtered[i]}_{filtered[i+1]}")
        
    return filtered + bigrams

def chunk_markdown_file(filepath: Path) -> list[dict]:
    """Split a markdown file into semantic chunks based on headings and paragraphs."""
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    filename = filepath.name
    # Split content by markdown section headings (## or #)
    raw_sections = re.split(r'\n(?=#{1,3}\s)', content)
    chunks = []
    
    doc_title_match = re.search(r'^#\s+(.+)$', content, re.MULTILINE)
    doc_title = doc_title_match.group(1).strip() if doc_title_match else filename.replace('.md', '')

    chunk_idx = 1
    for sec in raw_sections:
        sec = sec.strip()
        if not sec:
            continue
            
        lines = sec.split('\n')
        heading = lines[0].strip('# \t\r')
        body = '\n'.join(lines[1:]).strip() if len(lines) > 1 else lines[0]
        
        # If section is very short (like just a title), don't discard if it has content
        chunk_text = sec
        clean_chunk = clean_text(chunk_text)
        
        # Extract tags / keywords
        tags = set(re.findall(r'\b[a-zA-Z]{3,}\b', heading.lower()))
        
        # Boost title and heading tokens for higher retrieval fidelity
        base_tokens = tokenize(clean_chunk)
        heading_tokens = tokenize(heading) * 2
        title_tokens = tokenize(doc_title) * 2
        all_tokens = base_tokens + heading_tokens + title_tokens

        chunks.append({
            "id": f"{filepath.stem}_{chunk_idx:02d}",
            "source": filename,
            "doc_title": doc_title,
            "section": heading,
            "raw_content": chunk_text,
            "clean_content": clean_chunk,
            "tokens": all_tokens
        })
        chunk_idx += 1

    return chunks

def build_index():
    print(f"[*] Scanning markdown files in: {KB_DIR}")
    md_files = sorted(glob.glob(str(KB_DIR / "*.md")))
    if not md_files:
        raise FileNotFoundError(f"No markdown files found in {KB_DIR}")

    all_chunks = []
    for f in md_files:
        path = Path(f)
        chunks = chunk_markdown_file(path)
        print(f"  - {path.name}: {len(chunks)} chunks extracted")
        all_chunks.extend(chunks)

    num_docs = len(all_chunks)
    print(f"[*] Total semantic chunks: {num_docs}")

    # Calculate Document Frequency (DF) for each token
    df_counts = {}
    for chunk in all_chunks:
        unique_tokens = set(chunk["tokens"])
        for token in unique_tokens:
            df_counts[token] = df_counts.get(token, 0) + 1

    # Filter out tokens that appear only once in the entire corpus if vocabulary is too noisy,
    # but keep all technical keywords
    vocab_keys = sorted(df_counts.keys())
    print(f"[*] Vocabulary size: {len(vocab_keys)} terms")

    # Compute IDF for vocabulary
    # Smoothed IDF: ln((N + 1) / (df + 1)) + 1
    idf_table = {}
    for term, df in df_counts.items():
        idf_table[term] = round(math.log((num_docs + 1) / (df + 1)) + 1.0, 4)

    # Compute normalized TF-IDF vector for each chunk
    processed_chunks = []
    for chunk in all_chunks:
        tokens = chunk["tokens"]
        if not tokens:
            continue
            
        # Term Frequency in this chunk
        tf_counts = {}
        for t in tokens:
            tf_counts[t] = tf_counts.get(t, 0) + 1
            
        doc_len = len(tokens)
        
        # Build sparse representation: term -> weight
        sparse_vector = {}
        sq_sum = 0.0
        for t, count in tf_counts.items():
            if t in idf_table:
                # Sublinear TF: (1 + ln(tf)) * idf
                tf_weight = 1.0 + math.log(count)
                weight = tf_weight * idf_table[t]
                sparse_vector[t] = weight
                sq_sum += weight * weight
                
        # L2-normalize vector
        norm = math.sqrt(sq_sum) if sq_sum > 0 else 1.0
        norm_vector = {t: round(w / norm, 4) for t, w in sparse_vector.items()}

        processed_chunks.append({
            "id": chunk["id"],
            "source": chunk["source"],
            "doc_title": chunk["doc_title"],
            "section": chunk["section"],
            "content": chunk["raw_content"],
            "snippet": chunk["clean_content"][:240] + ("..." if len(chunk["clean_content"]) > 240 else ""),
            "vector": norm_vector
        })

    index_data = {
        "meta": {
            "version": "1.0.0",
            "name": "Asma Al-Garably RAG Knowledge Base",
            "total_chunks": len(processed_chunks),
            "sources": [Path(f).name for f in md_files],
            "vocab_size": len(idf_table)
        },
        "idf": idf_table,
        "chunks": processed_chunks
    }

    with open(OUTPUT_INDEX, 'w', encoding='utf-8') as out:
        json.dump(index_data, out, indent=2, ensure_ascii=False)

    print(f"[OK] Successfully generated RAG vector index at: {OUTPUT_INDEX}")
    print(f"[OK] Indexed {len(processed_chunks)} chunks across {len(md_files)} knowledge sources.")
    return index_data

if __name__ == "__main__":
    build_index()
