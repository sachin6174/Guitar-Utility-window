@echo off
echo.
echo =================================================
echo    Starting Guitar Utility Windows App
echo =================================================
echo.

echo Setting environment variables...
set NODE_ENV=development
set ELECTRON_IS_DEV=1

echo.
echo Starting React development server...
start "React Dev Server" cmd /k "npm run start:renderer"

echo.
echo Waiting for React server to start...
timeout /t 10 /nobreak > nul

echo.
echo Starting Electron app...
npm run start:electron

echo.
echo =================================================
echo    Guitar Utility is now running!
echo =================================================
pause