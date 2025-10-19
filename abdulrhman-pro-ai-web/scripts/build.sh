#!/bin/bash
# Abdulrhman.pro AI Web Platform - Build Script
# Copyright (C) 2024 Abdulrhman.pro and others.
# Licensed under the MIT License.

set -e

echo "🚀 Building Abdulrhman.pro AI Web Platform..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2)
REQUIRED_VERSION="18.0.0"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
    print_error "Node.js version $NODE_VERSION is not supported. Please install Node.js 18 or higher."
    exit 1
fi

print_success "Node.js version $NODE_VERSION detected"

# Check if npm is available
if ! command -v npm &> /dev/null; then
    print_error "npm is not available. Please install npm."
    exit 1
fi

# Install dependencies
print_status "Installing dependencies..."
npm ci

# Bootstrap lerna packages
print_status "Bootstrapping packages..."
npx lerna bootstrap

# Build core packages first
print_status "Building core packages..."
npx lerna run build --scope=abdulrhman-core

# Build extensions
print_status "Building extensions..."
npx lerna run build --scope=abdulrhman-ai-agents
npx lerna run build --scope=abdulrhman-cloud-services
npx lerna run build --scope=abdulrhman-collaboration
npx lerna run build --scope=abdulrhman-arabic-support
npx lerna run build --scope=abdulrhman-theme

# Build main Theia application
print_status "Building main Theia application..."
npx lerna run build --scope=abdulrhman-pro-ai-app

# Build frontend website
print_status "Building frontend website..."
cd frontend-website
npm ci
npm run build
cd ..

print_success "Build completed successfully!"

# Generate build info
BUILD_TIME=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
GIT_COMMIT=$(git rev-parse HEAD 2>/dev/null || echo "unknown")
GIT_BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "unknown")

cat > build-info.json << EOF
{
  "name": "Abdulrhman.pro AI Web Platform",
  "version": "1.0.0",
  "buildTime": "$BUILD_TIME",
  "gitCommit": "$GIT_COMMIT",
  "gitBranch": "$GIT_BRANCH",
  "nodeVersion": "$NODE_VERSION",
  "platform": "$(uname -s)",
  "architecture": "$(uname -m)"
}
EOF

print_success "Build info generated: build-info.json"

# Optional: Run tests
if [ "$1" = "--with-tests" ]; then
    print_status "Running tests..."
    npm test
    print_success "All tests passed!"
fi

# Optional: Generate documentation
if [ "$1" = "--with-docs" ]; then
    print_status "Generating documentation..."
    npx typedoc --out docs/api packages/*/src extensions/*/src
    print_success "Documentation generated in docs/api"
fi

echo ""
print_success "🎉 Abdulrhman.pro AI Web Platform build completed!"
echo ""
echo "Next steps:"
echo "  1. Run locally: npm start"
echo "  2. Build Docker images: docker-compose build"
echo "  3. Deploy to AWS: cd infrastructure/terraform && terraform apply"
echo ""
print_status "For more information, visit: https://docs.abdulrhman.pro"