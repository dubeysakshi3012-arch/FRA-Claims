@echo off
echo ========================================
echo    FRA Atlas - Windows Setup Script
echo ========================================
echo.

echo Checking prerequisites...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

where psql >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: PostgreSQL is not installed or not in PATH
    echo Please install PostgreSQL from https://www.postgresql.org/download/windows/
    pause
    exit /b 1
)

echo Prerequisites check passed!
echo.

echo Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)

echo Installing frontend dependencies...
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)

echo.
echo ========================================
echo    Setup completed successfully!
echo ========================================
echo.
echo Next steps:
echo 1. Create PostgreSQL database: createdb fra_atlas
echo 2. Enable PostGIS: psql -U postgres -d fra_atlas -c "CREATE EXTENSION IF NOT EXISTS postgis;"
echo 3. Setup environment: Copy backend\env.example to backend\.env
echo 4. Initialize database: cd backend && npm run setup:db && npm run seed
echo 5. Start servers: npm run dev (backend) and npm run dev (frontend)
echo.
pause

