@echo off
echo ========================================
echo Starting MedVault Frontend Server
echo ========================================
echo.

cd frontend

echo Checking for Node.js...
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed
    echo Please install from: https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js found! Installing dependencies...
echo.

if not exist "node_modules" (
    echo Installing npm packages...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo ERROR: npm install failed!
        pause
        exit /b 1
    )
)

echo.
echo ========================================
echo Starting Vite Development Server...
echo Frontend will be available at: http://localhost:5173
echo ========================================
echo.

call npm run dev
