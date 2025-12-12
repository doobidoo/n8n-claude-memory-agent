# SSH Setup for N8N Claude Workflow

## Summary

This guide walks through configuring SSH key authentication to localhost for the N8N workflow to execute Claude Code CLI commands.

---

## What Needs to Be Done

### 1. SSH Key Configuration
- **Location:** `~/.ssh/id_rsa` (or your preferred SSH key)
- **Public Key:** Add to `~/.ssh/authorized_keys`
- **Permissions:** Set correctly (600 for authorized_keys, 700 for .ssh)
- **Test:** Verify SSH connection to localhost

```bash
# Test SSH connection (replace USERNAME with your system username)
ssh USERNAME@localhost "whoami && pwd"
# Expected output:
# USERNAME
# /home/USERNAME (or /Users/USERNAME on macOS)
```

### 2. Claude CLI Verification
- **Path:** Typically `~/.local/bin/claude` or wherever you installed it
- **Version:** 2.0.5 or later (Claude Code)
- **Accessible via SSH:** Must be in PATH

```bash
# Verify Claude CLI is accessible via SSH
ssh USERNAME@localhost "which claude && claude --version"
# Expected output:
# /home/USERNAME/.local/bin/claude
# 2.0.5 (Claude Code)
```

### 3. N8N SSH Credential Setup
Create an SSH credential in N8N with these settings:
- **Credential Name:** "SSH Claude Server" (or your preferred name)
- **Type:** `sshPrivateKey`
- **Configuration:**
  - Host: `localhost`
  - Port: `22`
  - Username: `<your-system-username>`
  - Private Key: Contents from `~/.ssh/id_rsa`

### 4. Workflow Configuration
Update your N8N workflow with the following:
- Use the SSH credential you created above
- Set the working directory to your home directory
- Configure both SSH nodes:
  - Initial Claude Command node
  - Resume Claude Session node

---

## Workflow Configuration Details

### SSH Node: Initial Claude Command
```json
{
  "command": "claude -p \"{{ $json.prompt }}\" --session-id {{ $json.session_id }}",
  "cwd": "/home/USERNAME",
  "credentials": {
    "sshPrivateKey": {
      "id": "<your-credential-id>",
      "name": "SSH Claude Server"
    }
  }
}
```

### SSH Node: Resume Claude Session
```json
{
  "command": "claude -r \"{{ $json.follow_up_prompt }}\" --session-id {{ $json.session_id }}",
  "cwd": "/home/USERNAME",
  "credentials": {
    "sshPrivateKey": {
      "id": "<your-credential-id>",
      "name": "SSH Claude Server"
    }
  }
}
```

**Note:** Replace `/home/USERNAME` with `/Users/USERNAME` on macOS, or use `~` if supported by your N8N version.

---

## Claude CLI Authentication

The Claude CLI must be authenticated before the workflow can execute commands.

### Authentication Steps:

1. **Open Terminal** (not via SSH, use your local terminal)

2. **Run Login Command:**
   ```bash
   claude
   ```

3. **Follow Authentication Prompts:**
   - The CLI will guide you through the login process
   - You may need to authenticate via browser
   - An API key will be stored locally

4. **Verify Authentication:**
   ```bash
   claude --version
   # Should show version without error

   claude -p "test" --session-id $(uuidgen)
   # Should work without "Invalid API key" error
   ```

### Alternative: Set API Key Manually

If you have a Claude API key, you can set it directly:

```bash
# Create/edit Claude config
mkdir -p ~/.config/claude
cat > ~/.claude.toml << EOF
api_key = "YOUR_API_KEY_HERE"
EOF
```

---

## Testing the Workflow

Once Claude CLI is authenticated:

### 1. Via N8N UI
1. Open http://localhost:5678
2. Navigate to workflow "Claude Code AI Agent with Memory (MCP Integration)"
3. Click "Execute Workflow"
4. In the input, set: `{"prompt": "What is 2 + 2?"}`
5. Click "Execute"

### 2. Expected Flow
1. **Generate Session ID** - Creates UUID
2. **Extract Keywords** - Analyzes prompt ("What is 2 + 2?")
3. **Memory Search** - Searches for relevant past conversations
4. **Format Context** - Prepares retrieved memories
5. **Build Enhanced Prompt** - Adds context to prompt
6. **SSH Initial Command** - Executes `claude -p "..." --session-id <uuid>`
7. **Extract Facts** - Parses Claude's response
8. **Store Memory** - Saves important facts to memory service
9. **Continue?** - Checks if continuation needed
10. **SSH Resume** - (If needed) Executes `claude -r "..." --session-id <uuid>`

### 3. Verify Memory Integration

Check that memories are stored:
```bash
curl -s -X POST "http://localhost:8000/api/search" \
  -H "Content-Type: application/json" \
  -d '{"query": "what is 2 + 2", "n_results": 3}' | jq .
```

Should show the stored interaction with tags like:
- `n8n`
- `claude-code`
- `claude`

---

## SSH Configuration Files

You'll need to modify these files:

- **`~/.ssh/authorized_keys`** - Add your public key for localhost SSH access
- Ensure permissions are correct: `chmod 600 ~/.ssh/authorized_keys && chmod 700 ~/.ssh`

---

## Troubleshooting

### Issue: "Permission denied (publickey)"
**Solution:** Check authorized_keys permissions
```bash
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh
```

### Issue: "Invalid API key"
**Solution:** Authenticate Claude CLI (see "Final Step Required" above)

### Issue: "Invalid session ID. Must be a valid UUID."
**Solution:** The workflow generates proper UUIDs automatically. This error would only occur if testing manually with an invalid ID.

### Issue: "ECONNREFUSED localhost:8000"
**Solution:** Start the memory service
```bash
cd /path/to/mcp-memory-service
# Start the service (check README for exact command)
```

### Issue: "database is locked"
**Solution:** Restart MCP memory service
```bash
# Reconnect via /mcp command in Claude Code if using MCP integration
# Or restart the memory service HTTP server
```

---

## Memory Service Integration

The workflow integrates with the MCP Memory Service:

- **Endpoint:** http://localhost:8000 (default)
- **Search API:** `POST /api/search`
- **Storage API:** `POST /api/memories`

### Expected Status When Running

When properly configured, you should see:

- **Health Check:** Returns version info (e.g., v8.50.0+)
- **Search API:** Returns relevant memories based on query
- **Storage API:** Successfully stores new memories with metadata
- **Quality Boost:** Enabled (typically 30% quality weight, 70% semantic weight)
- **Database:** Connected with memory count and size info

### Verifying the Service

Check if the memory service is running:
```bash
curl http://localhost:8000/health
```

Expected response (example):
```json
{
  "status": "healthy",
  "version": "v8.50.0",
  "database": "connected",
  "memory_count": 1234,
  "database_size": "15.2MB"
}
```

Test the search API:
```bash
curl -s -X POST "http://localhost:8000/api/search" \
  -H "Content-Type: application/json" \
  -d '{"query": "test query", "n_results": 3}' | jq .
```

Expected response structure:
```json
{
  "results": [
    {
      "content": "Memory content...",
      "metadata": {
        "tags": ["tag1", "tag2"],
        "timestamp": "2024-01-01T12:00:00Z"
      },
      "score": 0.85
    }
  ]
}
```

Ensure the memory service is running before testing the workflow.

---

## Setup Steps Summary

1. **Configure SSH Keys** - Enable localhost SSH access
2. **Verify Claude CLI** - Ensure it's in PATH and accessible via SSH
3. **Create N8N Credential** - Add SSH private key credential
4. **Update Workflow** - Configure SSH nodes with credential
5. **Authenticate Claude CLI** - Login to Claude API
6. **Test Workflow** - Execute and verify memory integration

---

## Workflow Access

- **N8N UI:** http://localhost:5678 (default)
- **Memory Service:** http://localhost:8000 (default)

---

## Workflow Components

- **Total Nodes:** 11
- **SSH Nodes:** 2 (Initial + Resume)
- **Memory Nodes:** 2 (Search + Store)
- **Logic Nodes:** 7

---

## Success Indicators

When the workflow is fully operational, you should see:

1. ✅ Workflow executes without SSH errors
2. ✅ Claude responds via SSH with actual answers
3. ✅ Memories are stored in the memory service
4. ✅ Future executions retrieve relevant past context
5. ✅ Auto-tagging correctly identifies technologies
6. ✅ Facts are extracted from Claude responses
