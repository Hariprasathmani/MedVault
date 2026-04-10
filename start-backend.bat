@echo off
echo ========================================
echo Starting MedVault Backend Server
echo ========================================
echo.

cd backend

echo Checking for Maven...
where mvn >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Maven is not installed or not in PATH
    echo.
    echo Please install Maven from: https://maven.apache.org/download.cgi
    echo Or run the application from your IDE (IntelliJ IDEA, Eclipse, VS Code)
    echo.
    pause
    exit /b 1
)

echo Maven found! Building and starting backend...
echo.

mvn clean install -DskipTests
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Build failed!
    echo Check the error messages above.
    pause
    exit /b 1
)

echo.
echo ========================================
echo Starting Spring Boot Application...
echo Backend will be available at: http://localhost:8080
echo H2 Console: http://localhost:8080/h2-console
echo ========================================
echo.

mvn spring-boot:run
