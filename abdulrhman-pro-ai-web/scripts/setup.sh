#!/bin/bash
# Abdulrhman.pro AI - Setup Script
# © 2024 Abdulrhman.pro

set -e

echo "🚀 Setting up Abdulrhman.pro AI..."
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js
echo "📦 Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js >= 18.0.0 from https://nodejs.org"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js version is too old (requires >= 18.0.0)${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Node.js $(node -v)${NC}"

# Check Yarn
echo "📦 Checking Yarn..."
if ! command -v yarn &> /dev/null; then
    echo -e "${YELLOW}⚠️  Yarn not found, installing...${NC}"
    npm install -g yarn
fi
echo -e "${GREEN}✅ Yarn $(yarn -v)${NC}"

# Check Python
echo "📦 Checking Python..."
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python 3 is not installed${NC}"
    echo "Please install Python >= 3.10 from https://www.python.org"
    exit 1
fi
echo -e "${GREEN}✅ Python $(python3 --version)${NC}"

# Check Docker
echo "📦 Checking Docker..."
if ! command -v docker &> /dev/null; then
    echo -e "${YELLOW}⚠️  Docker not found (optional for development)${NC}"
else
    echo -e "${GREEN}✅ Docker $(docker --version)${NC}"
fi

echo ""
echo "📥 Installing dependencies..."

# Install Node.js dependencies
echo "Installing Node.js packages..."
yarn install

# Install Python dependencies
echo "Installing Python packages..."
cd extensions/ai-agents/python
pip3 install -r requirements.txt
cd ../../..

echo ""
echo "⚙️  Setting up environment..."

# Setup .env file
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo -e "${YELLOW}⚠️  Please edit .env file and add your API keys${NC}"
else
    echo -e "${GREEN}✅ .env file already exists${NC}"
fi

echo ""
echo "🏗️  Building application..."
yarn build

echo ""
echo -e "${GREEN}✅ Setup completed!${NC}"
echo ""
echo "📖 Quick Start:"
echo "   1. Edit .env and add your API keys (minimum: OPENAI_API_KEY)"
echo "   2. Start services:"
echo ""
echo "      # Option A: Using Docker (recommended)"
echo "      docker-compose -f docker-compose.dev.yml up"
echo ""
echo "      # Option B: Manual start"
echo "      # Terminal 1: yarn start"
echo "      # Terminal 2: cd extensions/ai-agents/python && python metagpt_web_service.py"
echo ""
echo "   3. Open http://localhost:3000"
echo ""
echo "📚 Documentation: ./README.md"
echo "🐛 Issues: https://github.com/abdulrhman-pro/abdulrhman-pro-ai/issues"
echo ""
echo "Happy coding! 💻✨"
echo ""
