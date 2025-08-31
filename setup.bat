@echo off
echo.
echo =================================================
echo    Guitar Utility Windows - Setup Script
echo =================================================
echo.
echo Installing dependencies...
echo.

npm install

if %errorlevel% neq 0 (
    echo.
    echo ERROR: Failed to install dependencies!
    echo Please make sure Node.js is installed.
    echo.
    pause
    exit /b 1
)

echo.
echo =================================================
echo    Installation Complete!
echo =================================================
echo.
echo To start the development app:
echo   npm start
echo.
echo To build for production:
echo   npm run build
echo.
echo To create Windows installer:
echo   npm run dist
echo.
echo =================================================
echo.
pause