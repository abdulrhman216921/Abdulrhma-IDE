# 📡 API Reference / مرجع API

Complete API documentation for Abdulrhman.pro AI platform.

---

## Base URL

```
Production: https://app.abdulrhman.pro
Development: http://localhost:3000
```

## Authentication / المصادقة

All API requests require authentication using JWT tokens.

```http
Authorization: Bearer <your-jwt-token>
```

---

## MetaGPT API

### Create Session / إنشاء جلسة

Create a new MetaGPT session for the current user.

```http
POST /api/metagpt/session/{userId}
```

**Response:**

```json
{
  "status": "success",
  "session_id": "user-123",
  "created_at": "2024-10-19T10:00:00Z"
}
```

### Start Project / بدء مشروع

Start a new MetaGPT project with requirements.

```http
POST /api/metagpt/project
Content-Type: application/json

{
  "session_id": "user-123",
  "requirements": {
    "description": "Build a todo app with React",
    "features": ["user authentication", "CRUD operations"],
    "techStack": ["React", "Node.js", "PostgreSQL"]
  }
}
```

**Response:**

```json
{
  "status": "started",
  "project_id": "proj-456"
}
```

### WebSocket Connection / اتصال WebSocket

Connect to MetaGPT WebSocket for real-time updates.

```javascript
const ws = new WebSocket('wss://app.abdulrhman.pro/ws/metagpt/user-123');

ws.onmessage = (event) => {
  const update = JSON.parse(event.data);
  console.log('MetaGPT Update:', update);
  // {
  //   stage: "Development",
  //   agent: "Engineer",
  //   output: "Creating components...",
  //   progress: 50
  // }
};

// Send command
ws.send(JSON.stringify({
  action: 'create_project',
  requirements: 'Build a todo app'
}));
```

---

## AI Agents API

### List Available Agents / قائمة الوكلاء المتاحة

Get list of all available AI agents.

```http
GET /api/agents
```

**Response:**

```json
{
  "agents": [
    {
      "id": "metagpt",
      "name": "MetaGPT",
      "type": "metagpt",
      "status": "idle",
      "capabilities": ["full-stack-development", "architecture"]
    },
    {
      "id": "code-engineer",
      "name": "Code Engineer",
      "type": "code-engineer",
      "status": "idle",
      "capabilities": ["code-generation", "refactoring"]
    }
  ]
}
```

### Execute Agent / تنفيذ وكيل

Execute a specific AI agent with a task.

```http
POST /api/agents/{agentId}/execute
Content-Type: application/json

{
  "task": {
    "type": "code-generation",
    "description": "Create a React component for user login",
    "context": {
      "language": "TypeScript",
      "framework": "React"
    }
  }
}
```

**Response:**

```json
{
  "success": true,
  "result": {
    "files": [
      {
        "path": "src/components/Login.tsx",
        "content": "// Login component code..."
      }
    ],
    "message": "Component created successfully"
  }
}
```

---

## Cloud Services API

### Google Cloud

#### Upload to Google Cloud Storage

```http
POST /api/cloud/google/storage/upload
Content-Type: multipart/form-data

{
  "file": <binary>,
  "bucket": "abdulrhman-ai-storage",
  "path": "projects/my-project/file.txt"
}
```

#### Translate Text

```http
POST /api/cloud/google/translate
Content-Type: application/json

{
  "text": "Hello, World!",
  "targetLanguage": "ar"
}
```

**Response:**

```json
{
  "translation": "مرحبا بالعالم!",
  "detectedLanguage": "en"
}
```

### AWS Services

#### Upload to S3

```http
POST /api/cloud/aws/s3/upload
Content-Type: multipart/form-data

{
  "file": <binary>,
  "bucket": "abdulrhman-ai-workspaces",
  "key": "workspaces/user-123/project.zip"
}
```

#### Invoke Lambda Function

```http
POST /api/cloud/aws/lambda/invoke
Content-Type: application/json

{
  "functionName": "my-function",
  "payload": {
    "action": "process",
    "data": "..."
  }
}
```

#### Query Amazon Bedrock (Claude)

```http
POST /api/cloud/aws/bedrock/invoke
Content-Type: application/json

{
  "prompt": "Explain React hooks",
  "modelId": "anthropic.claude-v2",
  "maxTokens": 1000
}
```

**Response:**

```json
{
  "completion": "React hooks are functions that let you use state and other React features...",
  "stopReason": "end_turn"
}
```

---

## Projects API

### List Projects / قائمة المشاريع

Get all projects for the current user.

```http
GET /api/projects
```

**Response:**

```json
{
  "projects": [
    {
      "id": "proj-123",
      "name": "My Todo App",
      "createdAt": "2024-10-15T10:00:00Z",
      "updatedAt": "2024-10-19T15:30:00Z",
      "status": "active",
      "files": 25,
      "size": "2.5 MB"
    }
  ]
}
```

### Create Project / إنشاء مشروع

```http
POST /api/projects
Content-Type: application/json

{
  "name": "New Project",
  "description": "My new project",
  "template": "react-typescript"
}
```

### Get Project Details / تفاصيل المشروع

```http
GET /api/projects/{projectId}
```

### Delete Project / حذف مشروع

```http
DELETE /api/projects/{projectId}
```

---

## User API

### Get Current User / الحصول على المستخدم الحالي

```http
GET /api/user/me
```

**Response:**

```json
{
  "id": "user-123",
  "email": "user@example.com",
  "name": "John Doe",
  "plan": "pro",
  "usage": {
    "projects": 5,
    "aiRequests": 450,
    "storage": "5.2 GB"
  }
}
```

### Update User Profile / تحديث الملف الشخصي

```http
PUT /api/user/profile
Content-Type: application/json

{
  "name": "Updated Name",
  "avatar": "https://...",
  "preferences": {
    "language": "ar",
    "theme": "dark"
  }
}
```

---

## Webhooks

### Register Webhook / تسجيل Webhook

```http
POST /api/webhooks
Content-Type: application/json

{
  "url": "https://your-server.com/webhook",
  "events": ["project.created", "metagpt.completed"],
  "secret": "your-webhook-secret"
}
```

### Webhook Events

All webhooks receive POST requests with the following format:

```json
{
  "event": "project.created",
  "timestamp": "2024-10-19T10:00:00Z",
  "data": {
    "project_id": "proj-123",
    "name": "My Project"
  }
}
```

Available events:
- `project.created`
- `project.updated`
- `project.deleted`
- `metagpt.started`
- `metagpt.progress`
- `metagpt.completed`
- `agent.executed`

---

## Rate Limits / حدود الاستخدام

| Plan | Requests/Hour | AI Requests/Month |
|------|--------------|-------------------|
| Free | 100 | 100 |
| Pro | 1,000 | 1,000 |
| Team | 5,000 | 5,000 |
| Enterprise | Unlimited | Unlimited |

Rate limit headers:

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 950
X-RateLimit-Reset: 1634640000
```

---

## Error Responses / استجابات الأخطاء

All errors follow this format:

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Invalid project ID",
    "details": {
      "field": "projectId",
      "reason": "not_found"
    }
  }
}
```

### Error Codes

- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Rate Limit Exceeded
- `500` - Internal Server Error
- `503` - Service Unavailable

---

## SDK Examples / أمثلة SDK

### JavaScript/TypeScript

```typescript
import { AbdulrhmanAI } from '@abdulrhman-ai/sdk';

const client = new AbdulrhmanAI({
  apiKey: 'your-api-key'
});

// Start MetaGPT project
const session = await client.metagpt.createSession();
await client.metagpt.startProject(session.sessionId, {
  description: 'Build a todo app',
  features: ['authentication', 'CRUD']
});

// Listen for updates
client.metagpt.onUpdate((update) => {
  console.log('Progress:', update.progress + '%');
});
```

### Python

```python
from abdulrhman_ai import Client

client = Client(api_key='your-api-key')

# Start MetaGPT project
session = client.metagpt.create_session()
client.metagpt.start_project(
    session_id=session.session_id,
    requirements={
        'description': 'Build a todo app',
        'features': ['authentication', 'CRUD']
    }
)
```

---

## Support / الدعم

For API support:

- **Email**: api-support@abdulrhman.pro
- **Discord**: https://discord.gg/abdulrhman-ai
- **GitHub Issues**: https://github.com/abdulrhman-pro/abdulrhman-pro-ai/issues

---

© 2024 Abdulrhman.pro - All Rights Reserved
