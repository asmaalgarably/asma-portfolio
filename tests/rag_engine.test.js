/**
 * Node.js Unit & Integration Test Suite for Serverless RAG Engine
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { ServerlessRAGEngine } = require('../js/rag-engine.js');

const INDEX_PATH = path.join(__dirname, '..', 'data', 'knowledge_base', 'index.json');

async function runTestSuite() {
  console.log("=== Running Serverless RAG Engine JS Tests ===");

  const rawIndex = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'));
  const engine = new ServerlessRAGEngine();
  await engine.load(rawIndex);

  let passed = 0;
  let total = 0;

  function test(name, fn) {
    total++;
    try {
      fn();
      console.log(`  [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  [FAIL] ${name}:`, err.message);
    }
  }

  // Test 1: Index load sanity
  test("Index successfully loaded with valid metadata", () => {
    assert.strictEqual(engine.isLoaded, true);
    assert.ok(engine.chunks.length > 30, `Expected > 30 chunks, got ${engine.chunks.length}`);
    assert.ok(Object.keys(engine.idf).length > 500, `Expected > 500 terms in idf`);
  });

  // Test 2: Tokenization & Stopwords
  test("Tokenization cleans punctuation and filters stopwords", () => {
    const tokens = engine.tokenize("What is Nour.AI and how does Django work?");
    assert.ok(tokens.includes("nour"), "Tokens should include 'nour'");
    assert.ok(tokens.includes("django"), "Tokens should include 'django'");
    assert.ok(!tokens.includes("what"), "Stopword 'what' should be removed");
    assert.ok(!tokens.includes("is"), "Stopword 'is' should be removed");
    assert.ok(!tokens.includes("and"), "Stopword 'and' should be removed");
  });

  // Test 3: Cosine Similarity Math
  test("Cosine similarity calculation matches mathematical properties", () => {
    const vecA = { django: 0.6, python: 0.8 };
    const vecB = { django: 0.6, python: 0.8 };
    const vecC = { zatca: 1.0 };

    const identicalSim = engine.cosineSimilarity(vecA, vecB);
    assert.ok(Math.abs(identicalSim - 1.0) < 0.001, `Identical vectors must equal 1.0, got ${identicalSim}`);

    const orthogonalSim = engine.cosineSimilarity(vecA, vecC);
    assert.strictEqual(orthogonalSim, 0.0, `Orthogonal vectors must equal 0.0, got ${orthogonalSim}`);
  });

  // Test 4: Retrieval for Nour.AI
  test("Semantic query retrieves Nour.AI chunk with high confidence", () => {
    const res = engine.search("Tell me about Nour.AI architecture, Django, and prompt engineering");
    assert.ok(res.results.length > 0, "Should return results");
    assert.strictEqual(res.results[0].source, "nour_ai.md");
    assert.ok(res.results[0].similarity >= 0.20, `Expected score >= 0.20, got ${res.results[0].similarity}`);
  });

  // Test 5: Retrieval for Fatoorah AI
  test("Semantic query retrieves Fatoorah AI chunk for Saudi VAT and OCR", () => {
    const res = engine.search("How does Fatoorah AI validate Saudi VAT and OCR invoices?");
    assert.ok(res.results.length > 0, "Should return results");
    const hasFatoorah = res.results.some(r => r.source === "fatoorah_ai.md");
    assert.ok(hasFatoorah, "Top results must include fatoorah_ai.md");
    assert.ok(res.results[0].similarity >= 0.15);
  });

  // Test 6: Retrieval for Engineering Experience & Bio
  test("Semantic query retrieves experience from bio", () => {
    const res = engine.search("Where did Asma study and what is her degree and engineering background?");
    assert.ok(res.results.length > 0, "Should return results");
    const hasBio = res.results.some(r => r.source === "bio.md");
    assert.ok(hasBio, "Top results must include bio.md");
  });

  // Test 7: Grounded Synthesis
  test("Grounded synthesis returns valid response for Nour.AI", () => {
    const searchRes = engine.search("Nour.AI architecture");
    const synth = engine.synthesizeAnswer("Nour.AI architecture", searchRes.results);
    assert.strictEqual(synth.grounded, true);
    assert.ok(synth.answer.includes("Nour.AI"));
    assert.ok(synth.answer.includes("Django"));
  });

  // Test 9: Retrieval for AI Security Agent
  test("Semantic query retrieves AI-security-agent chunk for LangGraph & prompt defense", () => {
    const res = engine.search("LangGraph agent prompt injection defense cybersecurity");
    assert.ok(res.results.length > 0, "Should return results");
    const hasSec = res.results.some(r => r.source === "ai_security_agent.md");
    assert.ok(hasSec, "Top results must include ai_security_agent.md");
  });

  // Test 10: Retrieval for DAFTAR Gaza PWA
  test("Semantic query retrieves DAFTAR chunk for offline POS and Bluetooth printing", () => {
    const res = engine.search("DAFTAR offline-first Gaza retail debt ledger Bluetooth thermal printer");
    assert.ok(res.results.length > 0, "Should return results");
    const hasDaftar = res.results.some(r => r.source === "daftar_gaza.md");
    assert.ok(hasDaftar, "Top results must include daftar_gaza.md");
  });

  // Test 11: Retrieval for Diabetes Prediction
  test("Semantic query retrieves diabetes-prediction chunk for SMOTE and EasyOCR", () => {
    const res = engine.search("diabetes prediction SMOTE Random Forest EasyOCR lab intake");
    assert.ok(res.results.length > 0, "Should return results");
    const hasDiabetes = res.results.some(r => r.source === "diabetes_prediction.md");
    assert.ok(hasDiabetes, "Top results must include diabetes_prediction.md");
  });

  // Test 12: Grounded Synthesis for AI-security-agent in Arabic & English
  test("Grounded synthesis returns valid response for AI Security Agent", () => {
    const synthEn = engine.synthesizeAnswer("Tell me about AI-security-agent and LangGraph");
    assert.strictEqual(synthEn.grounded, true);
    assert.ok(synthEn.answer.includes("AI-Security-Agent") || synthEn.answer.includes("LangGraph"));

    const synthAr = engine.synthesizeAnswer("شو بتعرف عن مشروع AI security agent والأمن السيبراني؟");
    assert.strictEqual(synthAr.grounded, true);
    assert.ok(synthAr.answer.includes("AI-Security-Agent") || synthAr.answer.includes("LangGraph"));
  });

  // Test 13: Grounded Synthesis for DAFTAR in Palestinian dialect
  test("Grounded synthesis returns valid response for DAFTAR in Palestinian dialect", () => {
    const synth = engine.synthesizeAnswer("احكيلي عن تطبيق دفتر بغزة");
    assert.strictEqual(synth.grounded, true);
    assert.ok(synth.answer.includes("DAFTAR") || synth.answer.includes("دَفْتَر"));
    assert.ok(synth.answer.includes("IndexedDB") || synth.answer.includes("بلوتوث"));
  });

  // Test 14: Edge Case - Empty Query
  test("Edge case: Empty and whitespace queries return empty results", () => {
    const resEmpty = engine.search("");
    assert.strictEqual(resEmpty.length, 0);

    const resWhitespace = engine.search("     ");
    assert.strictEqual(resWhitespace.length, 0);
  });

  // Test 15: Edge Case - Off-topic Query
  test("Edge case: Off-topic query produces low score and ungrounded response", () => {
    const resOff = engine.search("supernova black hole quantum singularity", { threshold: 0.15 });
    const synth = engine.synthesizeAnswer("supernova black hole quantum singularity", resOff.results || []);
    assert.strictEqual(synth.grounded, false);
    assert.ok(synth.answer.includes("don't have verified information"));
  });

  test("Contact intent matches connect and work-with queries without hijacking project queries", () => {
    for (const q of ["ok i need to work with u", "i need to connect with u", "get in touch", "connect"]) {
      const res = engine.synthesizeAnswer(q, []);
      assert.strictEqual(res.grounded, true, `Expected grounded for "${q}"`);
      assert.ok(res.answer.includes("asmaalgarably@gmail.com"), `Expected email in reply for "${q}"`);
    }
    const projRes = engine.synthesizeAnswer("i need to see your projects", []);
    assert.strictEqual(projRes.grounded, true);
    assert.ok(projRes.answer.includes("AI-security-agent"), "Expected project list rather than contact fallback");
  });

  console.log(`\n==========================================`);
  console.log(`Test Summary: ${passed}/${total} passed`);
  if (passed === total) {
    console.log("[SUCCESS] All JavaScript RAG engine tests passed!");
    process.exit(0);
  } else {
    console.error("[FAILURE] Some JavaScript tests failed.");
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error("Test runner crashed:", err);
  process.exit(1);
});
