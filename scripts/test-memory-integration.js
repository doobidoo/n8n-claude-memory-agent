#!/usr/bin/env node

/**
 * Test script to validate N8N workflow memory integration logic
 * Simulates the workflow's memory service interactions
 */

const http = require('http');

// Test data
const testPrompt = "How do I create a Docker container with Python and connect it to my n8n workflow using SSH?";
const testResponse = `To create a Docker container with Python for n8n integration:

1. Important: Use the official Python base image for consistency
2. Install SSH server in the Dockerfile: RUN apt-get update && apt-get install -y openssh-server
3. Configure SSH to allow password authentication
4. Expose port 22 for SSH connections
5. Key finding: n8n SSH nodes work best with password authentication over key-based auth for simple setups

The solution involves creating a Dockerfile with Python 3.11 and openssh-server configured properly.`;

// Simulate keyword extraction (from Node 3)
function extractKeywords(prompt) {
  const words = prompt.toLowerCase().split(/\s+/);
  const stopWords = ["the", "is", "at", "which", "on", "a", "an", "and", "or", "but", "can", "you", "help", "me", "with"];
  const keywords = words
    .filter(w => w.length > 3 && !stopWords.includes(w))
    .slice(0, 7)
    .join(" ");

  return keywords;
}

// Simulate technology detection (from Node 3)
function detectCategories(prompt) {
  const categories = {
    "docker": ["docker", "container", "image", "dockerfile"],
    "git": ["git", "commit", "branch", "repository", "github"],
    "python": ["python", "pip", "django", "flask", "fastapi"],
    "javascript": ["javascript", "node", "npm", "typescript"],
    "n8n": ["n8n", "workflow", "automation"],
    "claude": ["claude", "ai", "llm", "assistant"],
    "database": ["database", "sql", "postgres", "mysql", "mongodb"],
    "cloud": ["aws", "azure", "gcp", "cloudflare"]
  };

  let detectedTags = ["n8n", "claude-code"];
  for (const [tag, kwList] of Object.entries(categories)) {
    if (kwList.some(kw => prompt.toLowerCase().includes(kw))) {
      detectedTags.push(tag);
    }
  }

  return detectedTags;
}

// Simulate fact extraction (from Node 8)
function extractFacts(response) {
  const sentences = response.split(/[.!?]+/).filter(s => s.trim().length > 0);

  const importancePatterns = [
    /important|crucial|key|note|remember|essential/i,
    /solution|fix|resolved|solved/i,
    /configured|setup|installed|created/i,
    /error|issue|problem.*fixed/i,
    /decided|concluded|determined/i,
    /found that|discovered|learned/i
  ];

  const importantSentences = sentences.filter(s =>
    importancePatterns.some(pattern => pattern.test(s))
  );

  const codeBlocks = response.match(/```[\s\S]*?```/g) || [];

  let extractableFacts = importantSentences.slice(0, 5).join(". ");
  if (codeBlocks.length > 0) {
    extractableFacts += "\n\n" + codeBlocks.slice(0, 2).join("\n\n");
  }

  return extractableFacts;
}

// HTTP request helper
function httpRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 8000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          resolve(body);
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// Run test
async function runTest() {
  console.log("🧪 Testing N8N Workflow Memory Integration\n");
  console.log("=" .repeat(60));

  // Step 1: Extract keywords
  console.log("\n📝 Step 1: Keyword Extraction");
  const keywords = extractKeywords(testPrompt);
  console.log(`   Input: ${testPrompt}`);
  console.log(`   Keywords: ${keywords}`);

  // Step 2: Detect categories
  console.log("\n🏷️  Step 2: Technology Detection");
  const tags = detectCategories(testPrompt);
  console.log(`   Detected tags: ${tags.join(", ")}`);

  // Step 3: Search memory
  console.log("\n🔍 Step 3: Memory Search");
  try {
    const searchResult = await httpRequest('POST', '/api/search', {
      query: keywords,
      n_results: 5,
      quality_boost: true,
      quality_weight: 0.3
    });
    console.log(`   Results found: ${searchResult.results ? searchResult.results.length : 0}`);
    if (searchResult.results && searchResult.results.length > 0) {
      console.log(`   Top result (score ${searchResult.results[0].similarity_score?.toFixed(3)}):`);
      console.log(`   "${searchResult.results[0].memory.content.substring(0, 80)}..."`);
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }

  // Step 4: Extract facts
  console.log("\n📊 Step 4: Fact Extraction");
  const facts = extractFacts(testResponse);
  console.log(`   Extracted ${facts.split(/[.!?]+/).filter(s => s.trim()).length} important sentences`);
  console.log(`   Sample: "${facts.substring(0, 100)}..."`);

  // Step 5: Store in memory
  console.log("\n💾 Step 5: Memory Storage");
  try {
    const storeResult = await httpRequest('POST', '/api/memories', {
      content: `Session Context: ${testPrompt}\n\nClaude Response Summary:\n${facts}`,
      tags: tags,
      memory_type: "claude-session",
      metadata: {
        session_id: "test-" + Date.now(),
        source: "n8n-workflow-test",
        timestamp: new Date().toISOString()
      }
    });
    console.log(`   ✅ Memory stored with hash: ${storeResult.content_hash?.substring(0, 16)}...`);
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }

  console.log("\n" + "=".repeat(60));
  console.log("✅ Test complete!\n");
}

runTest().catch(console.error);
