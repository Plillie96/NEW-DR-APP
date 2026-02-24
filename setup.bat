@echo off
REM FieldOps Platform - Quick Setup Script for Windows

echo.
echo ======================================
echo   FieldOps Platform Setup
echo ======================================
echo.

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo [X] Docker is not installed
    echo Download from: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

echo [OK] Docker found: 
docker --version

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo [X] Docker Desktop is not running
    echo Please start Docker Desktop application first
    pause
    exit /b 1
)

echo [OK] Docker is running
echo.

REM Start services
echo [*] Starting Docker services...
docker-compose up -d

echo.
echo [*] Waiting for services to start (10 seconds)...
timeout /nobreak /t 10

REM Run migrations
echo [*] Running database migrations...
docker-compose exec -T backend npm run prisma:migrate -- --skip-generate

echo.
echo [*] Seeding database with sample data...
docker-compose exec -T backend npm run prisma:seed

echo.
echo [OK] Setup Complete!
echo.
echo === Access your application ===
echo   - Web App:  http://localhost:5173
echo   - API:      http://localhost:3000
echo   - API Docs: http://localhost:3000/api
echo.
echo === Login Credentials ===
echo   - Email:    admin@fieldops.com
echo   - Password: password123
echo.
echo === Documentation ===
echo   - Quick Start:     QUICKSTART.md
echo   - Full Setup:      SETUP.md
echo   - Getting Started: GETTING_STARTED.md
echo.
echo === To Stop Services ===
echo   docker-compose down
echo.
pause
