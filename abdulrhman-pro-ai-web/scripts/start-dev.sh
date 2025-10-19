#!/bin/bash
# Abdulrhman.pro AI - Development Startup Script
# © 2024 Abdulrhman.pro

set -e

echo "🚀 Starting Abdulrhman.pro AI in development mode..."
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Creating from .env.example...${NC}"
    cp .env.example .env
    echo "Please edit .env and add your API keys, then run this script again."
    exit 1
fi

# Check if Docker is available
if command -v docker &> /dev/null && command -v docker-compose &> /dev/null; then
    echo "🐳 Starting with Docker Compose..."
    docker-compose -f docker-compose.dev.yml up
else
    echo "⚠️  Docker not found. Starting services manually..."
    echo ""
    
    # Check if databases are running
    echo "Checking PostgreSQL..."
    if ! nc -z localhost 5432 2>/dev/null; then
        echo "❌ PostgreSQL not running on port 5432"
        echo "Please start PostgreSQL or run: docker run -d --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 postgres:14"
        exit 1
    fi
    echo -e "${GREEN}✅ PostgreSQL running${NC}"
    
    echo "Checking Redis..."
    if ! nc -z localhost 6379 2>/dev/null; then
        echo "❌ Redis not running on port 6379"
        echo "Please start Redis or run: docker run -d --name redis -p 6379:6379 redis:7-alpine"
        exit 1
    fi
    echo -e "${GREEN}✅ Redis running${NC}"
    
    echo ""
    echo "Starting MetaGPT service..."
    cd extensions/ai-agents/python
    python metagpt_web_service.py &
    METAGPT_PID=$!
    cd ../../..
    
    echo "Starting Theia..."
    yarn start &
    THEIA_PID=$!
    
    echo ""
    echo -e "${GREEN}✅ Services started!${NC}"
    echo ""
    echo "MetaGPT Service: http://localhost:8000"
    echo "Theia IDE: http://localhost:3000"
    echo ""
    echo "Press Ctrl+C to stop all services"
    
    # Trap Ctrl+C
    trap "echo 'Stopping services...'; kill $METAGPT_PID $THEIA_PID; exit" INT
    
    # Wait
    wait
fi
