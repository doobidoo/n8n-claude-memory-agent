# N8N Claude Memory Agent

> An intelligent N8N workflow that integrates Claude Code CLI with MCP Memory Service for context-aware AI automation

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![N8N](https://img.shields.io/badge/N8N-Workflow-FF6D5A)](https://n8n.io)
[![Claude Code](https://img.shields.io/badge/Claude-Code-5A67D8)](https://claude.com)

## 🎯 Overview

This project provides a production-ready N8N workflow that orchestrates Claude Code CLI via SSH while maintaining conversation context through an MCP (Model Context Protocol) Memory Service. The workflow automatically:

- **Retrieves relevant context** from previous sessions using semantic search
- **Enhances prompts** with historical information
- **Executes Claude Code** commands via SSH with session persistence
- **Extracts and stores** important facts for future retrieval
- **Auto-tags** conversations by detected technologies

## ✨ Features

### 🧠 Memory Integration
- **Semantic Search**: Quality-boosted retrieval (30% quality, 70% semantic similarity)
- **Auto-Tagging**: Detects 8 technology categories (Docker, Git, Python, JavaScript, N8N, Claude, Database, Cloud)
- **Fact Extraction**: Identifies important information using 6 importance patterns
- **Session Tracking**: UUID-based session management for conversation continuity

### 🔧 Technical Implementation
- **11-Node Workflow**: Fully automated pipeline from trigger to storage
- **SSH Key Authentication**: Secure localhost connection with private key
- **Error Handling**: Graceful degradation with `continueOnFail` on HTTP nodes
- **Context Formatting**: Structured memory presentation with relevance scores

### 📊 Workflow Architecture

```
Manual Trigger
    ↓
Generate Session ID (UUID)
    ↓
Extract Keywords & Detect Topics
    ↓
Memory Service - Semantic Search (HTTP POST)
    ↓
Format Retrieved Context
    ↓
Build Enhanced Prompt
    ↓
SSH - Initial Claude Command (-p flag)
    ↓
Parse & Extract Important Facts
    ↓
Memory Service - Store Facts (HTTP POST)
    ↓
Continue Conversation? (IF)
    ↓
SSH - Resume Claude Session (-r flag)
```

## 📋 Prerequisites

### Required Services
- **N8N**: v1.0.0+ running on `http://localhost:5678`
- **MCP Memory Service**: v8.50.0+ running on `http://localhost:8000`
- **Claude Code CLI**: v2.0.5+ installed (typically `~/.local/bin/claude`)
- **SSH Server**: Enabled on localhost with key authentication

### System Requirements
- macOS, Linux, or WSL2
- SSH service running
- Node.js 18+ (for test scripts)
- Git (for version control)

## 🚀 Quick Start

### 1. Clone Repository

```bash
git clone <repository-url> n8n-claude-memory-agent
cd n8n-claude-memory-agent
```

### 2. Setup SSH Authentication

```bash
# Add your public key to authorized_keys
cat ~/.ssh/id_rsa.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys

# Test SSH connection
ssh localhost "whoami"
```

### 3. Authenticate Claude CLI

```bash
# Run in local terminal (not via SSH)
claude

# Follow authentication prompts
# Verify with:
claude -p "test" --session-id $(uuidgen)
```

### 4. Configure N8N Credential

1. Open N8N at http://localhost:5678
2. Go to **Credentials** → **New Credential**
3. Select **SSH Private Key**
4. Configure:
   - **Name**: "SSH Claude Server"
   - **Host**: localhost
   - **Port**: 22
   - **Username**: YOUR_USERNAME
   - **Private Key**: Paste your private key from `~/.ssh/id_rsa`
5. Save (note the credential ID)

### 5. Import Workflow

```bash
# Via N8N API
curl -X POST "http://localhost:5678/api/v1/workflows" \
  -H "X-N8N-API-KEY: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d @workflows/claude-agent-with-memory.json
```

Or import manually via N8N UI:
1. Go to **Workflows** → **Import from File**
2. Select `workflows/claude-agent-with-memory.json`
3. Update SSH credential ID if needed

### 6. Test the Workflow

```bash
# Test memory integration components
node scripts/test-memory-integration.js

# Expected output:
# ✅ Keyword extraction working
# ✅ Technology detection working
# ✅ Memory search returning results
# ✅ Memory storage successful
```

## 📁 Project Structure

```
n8n-claude-memory-agent/
├── workflows/
│   ├── claude-agent-with-memory.json      # Main workflow (11 nodes)
│   ├── claude-agent-networkchuck-style.json  # Simple NetworkChuck pattern
│   ├── claude-agent-simple.json           # Basic SSH integration
│   └── claude-agent-minimal.json          # Minimal example
├── scripts/
│   └── test-memory-integration.js         # Integration test script
├── docs/
│   ├── test-report.md                     # Comprehensive test results
│   └── ssh-setup-guide.md                 # SSH configuration guide
├── credentials/
│   └── ssh-credential-template.json       # SSH credential template
├── contexts/
│   └── n8n_context.json                   # N8N context provider rules
├── .gitignore
└── README.md
```

## 🔑 Environment Configuration

### N8N API Access

Set your N8N API key:

```bash
export N8N_API_KEY="your-api-key-here"
```

### Memory Service Configuration

Ensure the MCP Memory Service is running:

```bash
# Check health
curl http://localhost:8000/api/health

# Expected response:
# {"status":"healthy","version":"8.50.0","uptime_seconds":...}
```

## 🧪 Testing

### Test Memory Integration

```bash
cd scripts
node test-memory-integration.js
```

This validates:
- ✅ Keyword extraction logic
- ✅ Technology category detection
- ✅ Memory search API (POST /api/search)
- ✅ Memory storage API (POST /api/memories)
- ✅ Context formatting
- ✅ Fact extraction patterns

### Test SSH Connection

```bash
ssh localhost "claude --version"
# Expected: 2.0.5 (Claude Code)
```

### Test Workflow Execution

1. Open N8N workflow editor
2. Click **Execute Workflow**
3. Set input: `{"prompt": "What is Docker?"}`
4. Verify:
   - Memory search finds relevant context
   - Claude responds via SSH
   - Facts are stored in memory service
   - Auto-tagging detects "docker" category

## 📊 Workflow Components

### Node 1-2: Session Initialization
- **Manual Trigger**: Starts workflow execution
- **Generate Session ID**: Creates UUID for session tracking

### Node 3: Keyword & Topic Detection
- Filters stop words
- Extracts up to 7 keywords
- Auto-detects 8 technology categories

### Node 4: Memory Search
- **Endpoint**: `POST http://localhost:8000/api/search`
- **Quality Boost**: 30% quality, 70% semantic
- **Results**: Top 5 relevant memories

### Node 5-6: Prompt Enhancement
- Formats retrieved memories with scores
- Builds enhanced prompt with context injection
- Falls back to plain prompt if no memories

### Node 7: SSH Initial Command
- **Command**: `claude -p "..." --session-id <uuid>`
- **Working Directory**: User's home directory (configured in SSH node)
- **Authentication**: SSH private key

### Node 8: Fact Extraction
- Identifies important sentences (6 patterns)
- Extracts code blocks (up to 2)
- Prepares content for storage

### Node 9: Memory Storage
- **Endpoint**: `POST http://localhost:8000/api/memories`
- **Tags**: Auto-detected technologies
- **Metadata**: Session ID, source, timestamp

### Node 10-11: Conversation Continuation
- IF logic checks `continue_conversation` flag
- SSH resume with `-r` flag for multi-turn conversations

## 🎛️ Configuration

### Technology Categories

Edit Node 3 to add/modify categories:

```javascript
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
```

### Importance Patterns

Edit Node 8 to customize fact extraction:

```javascript
const importancePatterns = [
  /important|crucial|key|note|remember|essential/i,
  /solution|fix|resolved|solved/i,
  /configured|setup|installed|created/i,
  /error|issue|problem.*fixed/i,
  /decided|concluded|determined/i,
  /found that|discovered|learned/i
];
```

### Memory Service Parameters

Edit Node 4 to adjust search behavior:

```json
{
  "n_results": 5,
  "quality_boost": true,
  "quality_weight": 0.3
}
```

## 🐛 Troubleshooting

### "Invalid API key" when executing Claude

**Solution**: Authenticate Claude CLI locally:
```bash
claude  # Run in local terminal, not via SSH
```

### "Permission denied (publickey)" SSH error

**Solution**: Check SSH key permissions:
```bash
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh
```

### "ECONNREFUSED localhost:8000" on memory search

**Solution**: Start MCP Memory Service:
```bash
cd /path/to/mcp-memory-service
# Follow service README to start
```

### "database is locked" on memory storage

**Solution**: Reconnect to MCP service:
```bash
# In Claude Code, run:
/mcp
```

### Workflow fails at SSH node

**Solution**: Verify credential ID in workflow JSON matches your N8N credential:
```bash
# Get credential ID from N8N
curl -X GET "http://localhost:5678/api/v1/credentials" \
  -H "X-N8N-API-KEY: YOUR_KEY"

# Update workflow JSON nodes 7 and 11:
"credentials": {
  "sshPrivateKey": {
    "id": "YOUR_CREDENTIAL_ID",
    "name": "SSH Claude Server"
  }
}
```

## 📈 Performance Metrics

Based on testing (see `docs/test-report.md`):

- **Memory Search Latency**: <100ms (5 results)
- **Memory Storage Latency**: <50ms
- **Total Workflow Time**: ~2-3 seconds (without SSH wait time)
- **Test Coverage**: 70% (7/10 components fully validated)

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 Documentation

- **[SSH Setup Guide](docs/ssh-setup-guide.md)**: Complete SSH configuration walkthrough
- **[Test Report](docs/test-report.md)**: Comprehensive test results and validation
- **[N8N Context](contexts/n8n_context.json)**: N8N workflow rules and best practices

## 🔗 Related Projects

- **[MCP Memory Service](https://github.com/your-repo/mcp-memory-service)**: Semantic memory service with quality scoring
- **[Claude Code](https://claude.com/claude-code)**: Official Claude CLI
- **[N8N](https://n8n.io)**: Workflow automation platform

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- **NetworkChuck**: Inspiration for SSH-based Claude orchestration pattern
- **Anthropic**: Claude Code CLI and API
- **N8N Community**: Workflow automation platform

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/your-repo/n8n-claude-memory-agent/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-repo/n8n-claude-memory-agent/discussions)

---

**Built with ❤️ for the AI automation community**

*Last Updated: 2025-12-11*
