#!/bin/bash

# FRA Atlas Setup Script
echo "🚀 Setting up FRA Atlas - AI-powered Forest Rights Act Decision Support System"
echo "=================================================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL 13+ with PostGIS extension first."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Create environment files
echo "⚙️  Creating environment files..."

# Backend environment
if [ ! -f backend/.env ]; then
    cp backend/env.example backend/.env
    echo "✅ Created backend/.env file"
else
    echo "ℹ️  backend/.env already exists"
fi

# Frontend environment
if [ ! -f frontend/.env ]; then
    cat > frontend/.env << EOF
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_MAPBOX_ACCESS_TOKEN=your_mapbox_token_here
EOF
    echo "✅ Created frontend/.env file"
else
    echo "ℹ️  frontend/.env already exists"
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p backend/uploads
mkdir -p backend/logs
mkdir -p shared

echo "✅ Directories created"

# Database setup
echo "🗄️  Setting up database..."
echo "Please ensure PostgreSQL is running and create a database named 'fra_atlas'"
echo "Then run: cd backend && npm run setup:db"
echo "And: cd backend && npm run seed"

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Start PostgreSQL and create database 'fra_atlas'"
echo "2. Run: cd backend && npm run setup:db"
echo "3. Run: cd backend && npm run seed"
echo "4. Start development servers: npm run dev"
echo ""
echo "Or use Docker: docker-compose up -d"
echo ""
echo "Access the application at:"
echo "- Frontend: http://localhost:3000"
echo "- Backend API: http://localhost:5000"
echo "- API Documentation: http://localhost:5000/api-docs"
