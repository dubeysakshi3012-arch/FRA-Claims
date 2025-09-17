@echo off
echo ========================================
echo    Starting FRA Atlas Development
echo ========================================
echo.

echo Starting backend server...
start "FRA Atlas Backend" cmd /k "cd backend && npm run dev"

echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak >nul

echo Starting frontend server...
start "FRA Atlas Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo    Servers are starting...
echo ========================================
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to close this window...
pause >nul

