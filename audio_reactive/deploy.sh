#!/bin/bash

# Daydream AI Canvas Deployment Script
# This script helps deploy the app to various hosting platforms

set -e

echo "🎨 Daydream AI Canvas Deployment Helper"
echo "======================================"

# Check if we're in the right directory
if [ ! -f "index.html" ]; then
    echo "❌ Error: index.html not found. Please run this script from the project root."
    exit 1
fi

echo "✅ Project files found"

# Function to deploy to different platforms
deploy_github_pages() {
    echo "📦 Preparing for GitHub Pages deployment..."
    
    # Create a gh-pages branch if it doesn't exist
    if ! git show-ref --verify --quiet refs/heads/gh-pages; then
        git checkout --orphan gh-pages
        git rm -rf .
        git add index.html styles.css audio-engine.js daydream-api.js app.js config.js README.md
        git commit -m "Initial GitHub Pages deployment"
        git push -u origin gh-pages
    else
        git checkout gh-pages
        git merge main --no-edit
        git push origin gh-pages
    fi
    
    git checkout main
    echo "✅ Deployed to GitHub Pages"
    echo "🌐 Your app will be available at: https://username.github.io/repository-name"
}

deploy_netlify() {
    echo "📦 Preparing for Netlify deployment..."
    
    # Create netlify.toml if it doesn't exist
    if [ ! -f "netlify.toml" ]; then
        cat > netlify.toml << 'EOF'
[build]
  publish = "."
  
[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "SAMEORIGIN"
    X-Content-Type-Options = "nosniff"
    
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
EOF
        echo "✅ Created netlify.toml"
    fi
    
    echo "🌐 Ready for Netlify deployment"
    echo "📋 Instructions:"
    echo "   1. Push your code to GitHub"
    echo "   2. Connect your repository to Netlify"
    echo "   3. Deploy automatically!"
}

deploy_vercel() {
    echo "📦 Preparing for Vercel deployment..."
    
    # Create vercel.json if it doesn't exist
    if [ ! -f "vercel.json" ]; then
        cat > vercel.json << 'EOF'
{
  "version": 2,
  "builds": [
    {
      "src": "index.html",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "SAMEORIGIN"
        }
      ]
    }
  ]
}
EOF
        echo "✅ Created vercel.json"
    fi
    
    echo "🌐 Ready for Vercel deployment"
    echo "📋 Instructions:"
    echo "   1. Install Vercel CLI: npm i -g vercel"
    echo "   2. Run: vercel"
    echo "   3. Follow the prompts!"
}

# Local development server
start_dev_server() {
    echo "🚀 Starting local development server..."
    
    # Check if Node.js is installed
    if ! command -v node &> /dev/null; then
        echo "❌ Node.js is required but not installed."
        echo "📋 Please install Node.js from https://nodejs.org"
        exit 1
    fi
    
    # Install dependencies if package.json exists
    if [ -f "package.json" ]; then
        echo "📦 Installing dependencies..."
        npm install
    fi
    
    # Start server
    echo "🌐 Starting server on http://localhost:8080"
    echo "📱 Use Ctrl+C to stop the server"
    
    if command -v npx &> /dev/null; then
        npx http-server . -p 8080 -c-1 --cors
    else
        python3 -m http.server 8080 2>/dev/null || python -m SimpleHTTPServer 8080
    fi
}

# Check SSL certificate for HTTPS
check_https() {
    echo "🔒 HTTPS is required for:"
    echo "   - Microphone access"
    echo "   - WebRTC functionality"
    echo "   - Full app features"
    echo ""
    echo "✅ GitHub Pages, Netlify, and Vercel provide HTTPS automatically"
    echo "🔧 For local development, consider using ngrok or similar tunneling service"
}

# Main menu
echo ""
echo "Choose deployment option:"
echo "1) Start local development server"
echo "2) Prepare for GitHub Pages"
echo "3) Prepare for Netlify"
echo "4) Prepare for Vercel"
echo "5) Check HTTPS requirements"
echo "6) Exit"
echo ""

read -p "Enter your choice (1-6): " choice

case $choice in
    1)
        start_dev_server
        ;;
    2)
        deploy_github_pages
        ;;
    3)
        deploy_netlify
        ;;
    4)
        deploy_vercel
        ;;
    5)
        check_https
        ;;
    6)
        echo "👋 Goodbye!"
        exit 0
        ;;
    *)
        echo "❌ Invalid choice. Please run the script again."
        exit 1
        ;;
esac

echo ""
echo "🎉 Done! Your Daydream AI Canvas is ready to go!"
echo "📖 Don't forget to check the README.md for usage instructions."