@echo off
title Wortweg - German A1
REM Double-click this file to start Wortweg and open it in your browser.
cd /d "%~dp0"

where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Download it from https://nodejs.org and try again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo First start: installing dependencies, please wait...
  call npm install
  if errorlevel 1 (
    echo Install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

echo.
echo  Wortweg is starting... your browser will open in a moment.
echo  Keep this window open while you study. Close it to stop the app.
echo.
call npm run dev -- --open
pause
