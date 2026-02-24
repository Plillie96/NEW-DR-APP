#!/bin/bash
# FieldOps Platform - Quick Setup Script

echo "🚀 FieldOps Platform Setup"
echo "=========================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed"
    echo "Download from: https://www.docker.com/products/docker-desktop"
    exit 1
fi

echo "✅ Docker found: $(docker --version)"

# Check if Docker daemon is running
if ! docker info &> /dev/null; then
    echo "❌ Docker Desktop is not running"
    echo "Please start Docker Desktop application first"
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Start services
echo "🐳 Starting Docker services..."
docker-compose up -d

echo ""
echo "⏳ Waiting for services to start..."
sleep 10

# Run migrations
echo "📦 Running database migrations..."
docker-compose exec -T backend npm run prisma:migrate -- --skip-generate

echo ""
echo "🌱 Seeding database with sample data..."
docker-compose exec -T backend npm run prisma:seed

echo ""
echo "✅ Setup Complete!"
echo ""
echo "🌐 Access your application:"
echo "  - Web App:  http://localhost:5173"
echo "  - API:      http://localhost:3000"
echo "  - API Docs: http://localhost:3000/api"
echo ""
echo "🔑 Login with:"
echo "  - Email:    admin@fieldops.com"
echo "  - Password: password123"
echo ""
echo "📖 Documentation:"
echo "  - Quick Start:     QUICKSTART.md"
echo "  - Full Setup:      SETUP.md"
echo "  - Getting Started: GETTING_STARTED.md"
echo ""
echo "🛑 To stop services: docker-compose down"
echo ""
