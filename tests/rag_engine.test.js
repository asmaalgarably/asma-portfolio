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
    const res = engine.search("Tell me about Nour.AI architecture, Django, and RAG");
    assert.ok(res.results.length > 0, "Should return results");
    assert.strictEqual(res.results[0].source, "nour_ai.md");
    assert.ok(res.results[0].similarity >= 0.25, `Expected score >= 0.25, got ${res.results[0].similarity}`);
  });

  // Test 5: Retrieval for Fatoorah AI
  test("Semantic query retrieves Fatoorah AI chunk for Saudi VAT and OCR", () => {
    const res = engine.search("How does Fatoorah AI validate Saudi VAT and OCR invoices?");
    assert.ok(res.results.length > 0, "Should return results");
    const hasFatoorah = res.results.some(r => r.source === "fatoorah_ai.md");
    assert.ok(hasFatoorah, "Top results must include fatoorah_ai.md");
    assert.ok(res.results[0].similarity >= 0.15);
  });

  // Test 6: Retrieval for BasiraLens & Bio
  test("Semantic query retrieves BasiraLens experience from bio", () => {
    const res = engine.search("Where did Asma work and what is her experience at BasiraLens?");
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

  // Test 8: Edge Case - Empty Query
  test("Edge case: Empty and whitespace queries return empty results", () => {
    const resEmpty = engine.search("");
    assert.strictEqual(resEmpty.length, 0);

    const resWhitespace = engine.search("     ");
    assert.strictEqual(resWhitespace.length, 0);
  });

  // Test 9: Edge Case - Off-topic Query
  test("Edge case: Off-topic query produces low score and ungrounded response", () => {
    const resOff = engine.search("supernova black hole quantum singularity", { threshold: 0.15 });
    const synth = engine.synthesizeAnswer("supernova black hole quantum singularity", resOff.results || []);
    assert.strictEqual(synth.grounded, false);
    assert.ok(synth.answer.includes("don't have verified information"));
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
