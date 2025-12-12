# N8N Workflow Files

This directory contains all N8N workflow JSON files for the Claude Memory Agent project.

## Available Workflows

### 1. claude-agent-with-memory.json ⭐️ RECOMMENDED
**11 nodes** | **Full Memory Integration** | **Production Ready**

The complete workflow with MCP Memory Service integration.

**Features:**
- Semantic memory search with quality boosting
- Auto-tagging based on technology detection
- Intelligent fact extraction from responses
- Session-based context management
- SSH execution with private key auth

**Use Cases:**
- Production deployment with persistent memory
- Multi-session conversations with context
- Automated knowledge base building

**Deployment:**
```bash
curl -X POST "http://localhost:5678/api/v1/workflows" \
  -H "X-N8N-API-KEY: YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d @claude-agent-with-memory.json
```

---

### 2. claude-agent-networkchuck-style.json
**5 nodes** | **NetworkChuck Pattern** | **Simple**

The original NetworkChuck-inspired workflow without memory integration.

**Features:**
- Basic SSH Claude execution
- Session ID generation
- Conversation continuation logic

**Use Cases:**
- Learning the NetworkChuck pattern
- Testing basic SSH integration
- Simple one-off Claude tasks

---

### 3. claude-agent-simple.json
**5 nodes** | **With IDs** | **Development**

Simple workflow with node IDs for easier debugging.

**Features:**
- Same as networkchuck-style
- Includes node IDs for reference
- Settings configured

**Use Cases:**
- Development and testing
- Understanding node structure
- API-based workflow manipulation

---

### 4. claude-agent-minimal.json
**5 nodes** | **Minimal Config** | **Clean**

Bare minimum workflow without extra configuration.

**Features:**
- Only required fields
- No settings object extras
- Clean node definitions

**Use Cases:**
- Starting template for customization
- Understanding minimal requirements
- Educational purposes

---

## Workflow Comparison

| Feature | With Memory | NetworkChuck | Simple | Minimal |
|---------|-------------|--------------|--------|---------|
| Nodes | 11 | 5 | 5 | 5 |
| Memory Search | ✅ | ❌ | ❌ | ❌ |
| Memory Storage | ✅ | ❌ | ❌ | ❌ |
| Auto-Tagging | ✅ | ❌ | ❌ | ❌ |
| Fact Extraction | ✅ | ❌ | ❌ | ❌ |
| SSH Execution | ✅ | ✅ | ✅ | ✅ |
| Session Management | ✅ | ✅ | ✅ | ✅ |
| Conversation Resume | ✅ | ✅ | ✅ | ✅ |
| Production Ready | ✅ | ⚠️ | ❌ | ❌ |

---

## Customization Guide

### Adding New Nodes

1. Export your workflow from N8N
2. Format the JSON (use `jq` or online formatter)
3. Verify all credential IDs are placeholders
4. Update documentation

### Modifying Memory Search

Edit Node 4 in `claude-agent-with-memory.json`:

```json
{
  "name": "Memory Service - Semantic Search",
  "parameters": {
    "bodyParameters": {
      "parameters": [
        {"name": "n_results", "value": 5},          // Number of memories to retrieve
        {"name": "quality_boost", "value": true},    // Enable quality boosting
        {"name": "quality_weight", "value": 0.3}     // 30% quality, 70% semantic
      ]
    }
  }
}
```

### Adding Technology Categories

Edit Node 3 in `claude-agent-with-memory.json`:

```javascript
const categories = {
  "your-tech": ["keyword1", "keyword2", "keyword3"]
};
```

---

## Import Instructions

### Via N8N API

```bash
# Set your API key
export N8N_API_KEY="your-key-here"

# Import workflow
curl -X POST "http://localhost:5678/api/v1/workflows" \
  -H "X-N8N-API-KEY: $N8N_API_KEY" \
  -H "Content-Type: application/json" \
  -d @workflows/claude-agent-with-memory.json
```

### Via N8N UI

1. Open N8N at http://localhost:5678
2. Click **Workflows** → **Import from File**
3. Select the workflow JSON file
4. Click **Import**
5. Update credential IDs if needed
6. Save and activate

---

## Credential Configuration

All workflows require an SSH credential. Before importing:

1. Create SSH credential in N8N
2. Note the credential ID
3. Update workflow JSON:

```json
"credentials": {
  "sshPrivateKey": {
    "id": "YOUR_CREDENTIAL_ID",
    "name": "SSH Claude Server"
  }
}
```

See `../credentials/ssh-credential-template.json` for the required structure.

---

## Testing Workflows

After importing, test with:

```bash
# Test memory integration (if using claude-agent-with-memory.json)
node ../scripts/test-memory-integration.js

# Manual workflow execution via N8N UI
# 1. Open workflow editor
# 2. Click "Execute Workflow"
# 3. Provide input: {"prompt": "What is Docker?"}
# 4. Verify output
```

---

## Workflow IDs

After deployment, N8N assigns workflow IDs:

- **Format**: `{randomString}`
- **Example**: `AbCd1234EfGh5678`
- **Access URL**: `http://localhost:5678/workflow/{workflowId}`

Retrieve workflow IDs:

```bash
curl -X GET "http://localhost:5678/api/v1/workflows" \
  -H "X-N8N-API-KEY: $N8N_API_KEY" | jq '.[] | {id, name}'
```

---

## Version History

- **v1.0.0** (2025-12-11): Initial release with memory integration
  - 11-node workflow with MCP Memory Service
  - Auto-tagging and fact extraction
  - SSH key authentication
  - Quality-boosted semantic search

---

## Support

For issues with workflow execution:

1. Check **N8N execution logs**
2. Verify **SSH credentials** are configured
3. Ensure **Memory Service** is running at localhost:8000
4. Review **Claude CLI** authentication status

See `../docs/test-report.md` for detailed troubleshooting.
