@echo off
setlocal enabledelayedexpansion

:: Daydream AI Canvas Deployment Helper (Windows)
echo 🎨 Daydream AI Canvas Deployment Helper
echo ======================================

:: Check if we're in the right directory
if not exist "index.html" (
    echo ❌ Error: index.html not found. Please run this script from the project root.
    pause
    exit /b 1
)

echo ✅ Project files found

:menu
echo.
echo Choose deployment option:
echo 1^) Start local development server
echo 2^) Prepare for Netlify
echo 3^) Prepare for Vercel
echo 4^) Check HTTPS requirements
echo 5^) Open project folder
echo 6^) Exit
echo.

set /p choice="Enter your choice (1-6): "

if "%choice%"=="1" goto start_server
if "%choice%"=="2" goto netlify
if "%choice%"=="3" goto vercel
if "%choice%"=="4" goto https_info
if "%choice%"=="5" goto open_folder
if "%choice%"=="6" goto exit
goto invalid_choice

:start_server
echo 🚀 Starting local development server...

:: Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is required but not installed.
    echo 📋 Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

:: Install dependencies if package.json exists
if exist "package.json" (
    echo 📦 Installing dependencies...
    npm install
)

:: Start server
echo 🌐 Starting server on http://localhost:8080
echo 📱 Use Ctrl+C to stop the server
echo.

:: Try different server options
npx http-server . -p 8080 -c-1 --cors 2>nul
if errorlevel 1 (
    python -m http.server 8080 2>nul
    if errorlevel 1 (
        python -m SimpleHTTPServer 8080 2>nul
        if errorlevel 1 (
            echo ❌ Could not start server. Please install Node.js or Python.
            pause
            exit /b 1
        )
    )
)
goto end

:netlify
echo 📦 Preparing for Netlify deployment...

:: Create netlify.toml if it doesn't exist
if not exist "netlify.toml" (
    echo [build] > netlify.toml
    echo   publish = "." >> netlify.toml
    echo. >> netlify.toml
    echo [[headers]] >> netlify.toml
    echo   for = "/*" >> netlify.toml
    echo   [headers.values] >> netlify.toml
    echo     X-Frame-Options = "SAMEORIGIN" >> netlify.toml
    echo     X-Content-Type-Options = "nosniff" >> netlify.toml
    echo. >> netlify.toml
    echo [[redirects]] >> netlify.toml
    echo   from = "/*" >> netlify.toml
    echo   to = "/index.html" >> netlify.toml
    echo   status = 200 >> netlify.toml
    echo ✅ Created netlify.toml
)

echo 🌐 Ready for Netlify deployment
echo 📋 Instructions:
echo    1. Push your code to GitHub
echo    2. Connect your repository to Netlify
echo    3. Deploy automatically!
pause
goto menu

:vercel
echo 📦 Preparing for Vercel deployment...

:: Create vercel.json if it doesn't exist
if not exist "vercel.json" (
    echo { > vercel.json
    echo   "version": 2, >> vercel.json
    echo   "builds": [ >> vercel.json
    echo     { >> vercel.json
    echo       "src": "index.html", >> vercel.json
    echo       "use": "@vercel/static" >> vercel.json
    echo     } >> vercel.json
    echo   ], >> vercel.json
    echo   "routes": [ >> vercel.json
    echo     { >> vercel.json
    echo       "src": "/(.*)", >> vercel.json
    echo       "dest": "/index.html" >> vercel.json
    echo     } >> vercel.json
    echo   ] >> vercel.json
    echo } >> vercel.json
    echo ✅ Created vercel.json
)

echo 🌐 Ready for Vercel deployment
echo 📋 Instructions:
echo    1. Install Vercel CLI: npm i -g vercel
echo    2. Run: vercel
echo    3. Follow the prompts!
pause
goto menu

:https_info
echo 🔒 HTTPS is required for:
echo    - Microphone access
echo    - WebRTC functionality
echo    - Full app features
echo.
echo ✅ GitHub Pages, Netlify, and Vercel provide HTTPS automatically
echo 🔧 For local development, consider using ngrok or similar tunneling service
echo.
echo 📋 To use ngrok:
echo    1. Download from https://ngrok.com
echo    2. Run: ngrok http 8080
echo    3. Use the HTTPS URL provided
pause
goto menu

:open_folder
echo 📂 Opening project folder...
start .
goto menu

:invalid_choice
echo ❌ Invalid choice. Please try again.
pause
goto menu

:exit
echo 👋 Goodbye!
exit /b 0

:end
echo.
echo 🎉 Done! Your Daydream AI Canvas is ready to go!
echo 📖 Don't forget to check the README.md for usage instructions.
pause