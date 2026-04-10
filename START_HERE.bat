@echo off
color 0A
echo.
echo  ███╗   ███╗███████╗██████╗ ██╗   ██╗ █████╗ ██╗   ██╗██╗  ████████╗
echo  ████╗ ████║██╔════╝██╔══██╗██║   ██║██╔══██╗██║   ██║██║  ╚══██╔══╝
echo  ██╔████╔██║█████╗  ██║  ██║██║   ██║███████║██║   ██║██║     ██║   
echo  ██║╚██╔╝██║██╔══╝  ██║  ██║╚██╗ ██╔╝██╔══██║██║   ██║██║     ██║   
echo  ██║ ╚═╝ ██║███████╗██████╔╝ ╚████╔╝ ██║  ██║╚██████╔╝███████╗██║   
echo  ╚═╝     ╚═╝╚══════╝╚═════╝   ╚═══╝  ╚═╝  ╚═╝ ╚═════╝ ╚══════╝╚═╝   
echo.
echo  Healthcare Management System - v2.0
echo  Production Ready Edition
echo.
echo ========================================================================
echo.
echo  Welcome to MedVault!
echo.
echo  This script will help you start the application.
echo.
echo  IMPORTANT: You need to start BOTH backend and frontend servers.
echo.
echo ========================================================================
echo.
echo  Choose an option:
echo.
echo  1. Start Backend Server (Spring Boot)
echo  2. Start Frontend Server (React + Vite)
echo  3. Open Documentation
echo  4. Check Prerequisites
echo  5. Exit
echo.
echo ========================================================================
echo.

set /p choice="Enter your choice (1-5): "

if "%choice%"=="1" (
    echo.
    echo Starting Backend Server...
    echo.
    echo NOTE: Keep this window open while using the application!
    echo.
    pause
    call start-backend.bat
) else if "%choice%"=="2" (
    echo.
    echo Starting Frontend Server...
    echo.
    echo NOTE: Make sure backend is already running!
    echo NOTE: Keep this window open while using the application!
    echo.
    pause
    call start-frontend.bat
) else if "%choice%"=="3" (
    echo.
    echo Opening Documentation...
    start README.md
    start QUICK_START_GUIDE.md
    start RUN_APPLICATION.md
    pause
) else if "%choice%"=="4" (
    echo.
    echo ========================================
    echo Checking Prerequisites...
    echo ========================================
    echo.
    
    echo Checking Java...
    java -version 2>&1 | findstr "version"
    if %ERRORLEVEL% EQU 0 (
        echo [OK] Java is installed
    ) else (
        echo [ERROR] Java is NOT installed
        echo Download from: https://adoptium.net/
    )
    echo.
    
    echo Checking Maven...
    where mvn >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo [OK] Maven is installed
        mvn -version | findstr "Apache Maven"
    ) else (
        echo [WARNING] Maven is NOT installed or not in PATH
        echo Download from: https://maven.apache.org/download.cgi
        echo OR use your IDE to run the backend
    )
    echo.
    
    echo Checking Node.js...
    node --version 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo [OK] Node.js is installed
    ) else (
        echo [ERROR] Node.js is NOT installed
        echo Download from: https://nodejs.org/
    )
    echo.
    
    echo Checking npm...
    npm --version 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo [OK] npm is installed
    ) else (
        echo [ERROR] npm is NOT installed
    )
    echo.
    
    echo ========================================
    echo.
    pause
    call START_HERE.bat
) else if "%choice%"=="5" (
    echo.
    echo Thank you for using MedVault!
    echo.
    timeout /t 2 >nul
    exit
) else (
    echo.
    echo Invalid choice! Please try again.
    echo.
    pause
    call START_HERE.bat
)
