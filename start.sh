#!/bin/bash

# ============================================
# BOT FACTORY PLATFORM - STARTUP SCRIPT
# ============================================

echo "🚀 Starting Bot Factory Platform..."
echo "===================================="

# Start PostgreSQL
echo "📦 Starting PostgreSQL..."
pg_ctl stop -D ~/../usr/var/lib/postgresql || true
pg_ctl start -D ~/../usr/var/lib/postgresql -l ~/postgres.log &
sleep 3

# Start Redis
echo "🔴 Starting Redis..."
redis-server --daemonize yes || true
sleep 2

# Start MongoDB
echo "🍃 Starting MongoDB..."
mkdir -p ~/data/db
mongod --fork --logpath ~/mongod.log --dbpath ~/data/db || true
sleep 3

# Install dependencies
echo "📦 Installing dependencies..."
cd backend && npm install
cd ../frontend && npm install
cd ..

# Create database
echo "🗄️  Setting up database..."
psql postgres -c "CREATE DATABASE botfactory;" 2>/dev/null || true
psql postgres -c "CREATE USER botuser WITH PASSWORD 'password';" 2>/dev/null || true
psql postgres -c "GRANT ALL PRIVILEGES ON DATABASE botfactory TO botuser;" 2>/dev/null || true

# Run database migrations
echo "🔄 Running database migrations..."
node backend/scripts/init-database.js

# Start the application
echo "🌐 Starting application..."
echo "🔗 Frontend: http://${REPL_SLUG}.${REPL_OWNER}.repl.co"
echo "🔗 Backend API: http://${REPL_SLUG}.${REPL_OWNER}.repl.co:5000"
echo "===================================="

# Start both frontend and backend
concurrently \
  "cd frontend && npm start" \
  "cd backend && npm start"
