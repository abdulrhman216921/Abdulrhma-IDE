# 🚀 Quick Start Guide / دليل البدء السريع

Get Abdulrhman.pro AI running in 5 minutes!

---

## ⚡ Fastest Way: Docker Compose

```bash
# 1. Clone the repository
git clone https://github.com/abdulrhman-pro/abdulrhman-pro-ai.git
cd abdulrhman-pro-ai-web

# 2. Setup environment variables
cp .env.example .env

# Edit .env and add your API keys (minimum required):
# - OPENAI_API_KEY
# - GOOGLE_GEMINI_API_KEY (optional)

# 3. Start all services
docker-compose -f docker-compose.dev.yml up

# 4. Access the application
# Theia IDE: http://localhost:3000
# MetaGPT Service: http://localhost:8000
# Landing Page: http://localhost:3001
```

That's it! 🎉

---

## 📦 Manual Installation

### Prerequisites

```bash
# Check your versions
node --version  # Should be >= 18.0.0
yarn --version  # Should be >= 1.22.0
python --version # Should be >= 3.10
```

### Step 1: Install Dependencies

```bash
# Install Node.js dependencies
yarn install

# Install Python dependencies for MetaGPT service
cd extensions/ai-agents/python
pip install -r requirements.txt
cd ../../..
```

### Step 2: Setup Environment

```bash
# Copy environment file
cp .env.example .env

# Edit .env with your API keys
nano .env  # or use your favorite editor
```

Minimum required in `.env`:

```bash
# OpenAI (for MetaGPT)
OPENAI_API_KEY=sk-your-openai-key

# Google Gemini (optional but recommended)
GOOGLE_GEMINI_API_KEY=your-gemini-key

# Database (default for development)
DATABASE_URL=postgresql://admin:password@localhost:5432/abdulrhman_ai
REDIS_URL=redis://localhost:6379
```

### Step 3: Start Services

**Terminal 1 - PostgreSQL:**

```bash
docker run -d \
  --name abdulrhman-postgres \
  -e POSTGRES_DB=abdulrhman_ai \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  postgres:14-alpine
```

**Terminal 2 - Redis:**

```bash
docker run -d \
  --name abdulrhman-redis \
  -p 6379:6379 \
  redis:7-alpine
```

**Terminal 3 - MetaGPT Service:**

```bash
cd extensions/ai-agents/python
python metagpt_web_service.py
# Service running on http://localhost:8000
```

**Terminal 4 - Theia Application:**

```bash
# Build the application
yarn build

# Start Theia
yarn start
# Application running on http://localhost:3000
```

**Terminal 5 - Landing Page (optional):**

```bash
cd frontend-website
npm install
npm run dev
# Website running on http://localhost:3001
```

---

## ✅ Verify Installation

### 1. Check Theia IDE

Open http://localhost:3000

You should see the Abdulrhman.pro AI IDE loading screen, then the full IDE interface.

### 2. Test MetaGPT

1. In Theia, go to **View → MetaGPT Panel**
2. Enter a simple requirement: "Create a hello world React app"
3. Click "Start Project"
4. Watch the AI agents work! 🤖

### 3. Test AI Chat

1. Go to **View → AI Chat**
2. Send a message: "Hello!"
3. You should receive a response from the AI agent

---

## 🎯 What's Next?

### Explore Features

- **MetaGPT Panel**: Create full projects with AI
- **AI Chat**: Talk with 6 different AI agents
- **File Explorer**: Manage your project files
- **Terminal**: Built-in terminal
- **Git Integration**: Version control built-in
- **Live Preview**: See your changes instantly

### Try Example Projects

```bash
# In MetaGPT Panel, try these requirements:

# Example 1: Simple Todo App
"Build a todo app with React and TypeScript. 
Features: add, edit, delete, and mark tasks as complete"

# Example 2: API Server
"Create a REST API server with Express and PostgreSQL.
Endpoints: CRUD operations for users"

# Example 3: Dashboard
"Build an admin dashboard with charts and tables.
Use React, Material-UI, and fake data"
```

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Check what's using the port
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or change the port in package.json
```

### MetaGPT Not Working

```bash
# Check if the service is running
curl http://localhost:8000/api/health

# Check Python dependencies
cd extensions/ai-agents/python
pip install -r requirements.txt --force-reinstall

# Check OpenAI API key
echo $OPENAI_API_KEY
```

### Database Connection Failed

```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Restart PostgreSQL
docker restart abdulrhman-postgres

# Check connection
psql -h localhost -U admin -d abdulrhman_ai
# Password: password
```

### Build Errors

```bash
# Clean and rebuild
yarn clean
rm -rf node_modules
yarn install
yarn build
```

---

## 📚 Learn More

- [Full Documentation](./README.md)
- [API Reference](./docs/API.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [Architecture](./docs/ARCHITECTURE.md)

---

## 🆘 Need Help?

- **Email**: support@abdulrhman.pro
- **GitHub Issues**: https://github.com/abdulrhman-pro/abdulrhman-pro-ai/issues
- **Discord**: https://discord.gg/abdulrhman-ai

---

## 🎉 You're Ready!

Start building amazing projects with AI assistance!

Happy Coding! 💻✨

---

© 2024 Abdulrhman.pro - MIT License
