/**
 * Main Application Controller
 * Integrates AudioEngine and DaydreamAPI for the complete web app experience
 */
class DaydreamCanvasApp {
  constructor() {
    this.audioEngine = null;
    this.daydreamAPI = new DaydreamAPI();
    this.statusChecker = new StreamStatusChecker(this.daydreamAPI);
    this.isInitialized = false;
    
    // Bind methods to maintain context
    this.createStream = this.createStream.bind(this);
    this.updateParams = this.updateParams.bind(this);
    this.deleteStream = this.deleteStream.bind(this);
    this.toggleMic = this.toggleMic.bind(this);
    this.checkStreamStatus = this.checkStreamStatus.bind(this);
  }

  /**
   * Initialize the application
   */
  async init() {
    if (this.isInitialized) return;
    
    try {
      console.log('Initializing Daydream Canvas App...');
      
      // Initialize audio engine
      const canvas = document.getElementById('audioCanvas');
      if (!canvas) {
        throw new Error('Audio canvas not found');
      }
      
      this.audioEngine = new AudioEngine(canvas);
      
      // Setup event listeners
      this.setupEventListeners();
      
      // Setup status checker callback
      this.statusChecker.onStatusChange((status) => {
        this.handleStreamStatusUpdate(status);
      });
      
      this.isInitialized = true;
      
      // Show CORS options if running on localhost
      this.checkAndShowCorsOptions();
      
      this.updateStatus('Application ready! Enter your API key to get started.', 'info');
      
      console.log('Application initialized successfully');
    } catch (error) {
      console.error('Failed to initialize application:', error);
      this.updateStatus(`Initialization failed: ${error.message}`, 'error');
    }
  }

  /**
   * Setup all event listeners
   */
  setupEventListeners() {
    // API Key validation
    const apiKeyInput = document.getElementById('apiKey');
    if (apiKeyInput) {
      apiKeyInput.addEventListener('input', (e) => {
        const hasKey = e.target.value.trim().length > 0;
        document.getElementById('createBtn').disabled = !hasKey;
      });
    }

    // Reactivity slider
    const reactivitySlider = document.getElementById('reactivity');
    if (reactivitySlider) {
      reactivitySlider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        document.getElementById('reactVal').textContent = value.toFixed(1);
        if (this.audioEngine) {
          this.audioEngine.setReactivity(value);
        }
      });
    }

    // Steps slider  
    const stepsSlider = document.getElementById('steps');
    if (stepsSlider) {
      stepsSlider.addEventListener('input', (e) => {
        document.getElementById('stepsVal').textContent = e.target.value;
      });
    }

    // Seed slider
    const seedSlider = document.getElementById('seed');
    if (seedSlider) {
      seedSlider.addEventListener('input', (e) => {
        document.getElementById('seedVal').textContent = e.target.value;
      });
    }

    // Canvas controls
    const toggleVisualizationBtn = document.getElementById('toggleVisualization');
    if (toggleVisualizationBtn) {
      toggleVisualizationBtn.addEventListener('click', () => {
        if (this.audioEngine) {
          this.audioEngine.toggleVisualization();
        }
      });
    }

    const resetCameraBtn = document.getElementById('resetCamera');
    if (resetCameraBtn) {
      resetCameraBtn.addEventListener('click', () => {
        if (this.audioEngine) {
          this.audioEngine.resetCamera();
        }
      });
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'Enter':
            e.preventDefault();
            if (this.daydreamAPI.isStreamActive()) {
              this.updateParams();
            } else {
              this.createStream();
            }
            break;
          case ' ':
            e.preventDefault();
            this.toggleMic();
            break;
        }
      }
    });
  }

  /**
   * Create a new Daydream stream
   */
  async createStream() {
    const apiKey = document.getElementById('apiKey').value.trim();
    if (!apiKey) {
      this.updateStatus('Please enter your API key', 'error');
      return;
    }

    try {
      this.updateStatus('Creating AI stream...', 'warning');
      this.setButtonsState({ create: false });
      
      // Set API key
      this.daydreamAPI.setApiKey(apiKey);
      
      // Show loading in output
      this.showLoadingInOutput(true);
      
      // Create stream
      const streamInfo = await this.daydreamAPI.createStream();
      
      // Setup WebRTC for canvas streaming
      await this.daydreamAPI.setupWebRTC(document.getElementById('audioCanvas'));
      
      // Update UI
      this.updateStreamInfo(streamInfo);
      this.showOutput(streamInfo.playbackId);
      
      // Enable controls
      this.setButtonsState({ 
        create: false, 
        update: true, 
        delete: true, 
        status: true 
      });
      
      this.updateStatus('Stream created successfully! 🎉', 'success');
      
      // Start status monitoring
      this.statusChecker.start();
      
      // Auto-update parameters after a short delay
      setTimeout(() => {
        this.updateParams();
      }, 2000);
      
    } catch (error) {
      console.error('Stream creation failed:', error);
      
      if (error.message === 'CORS_ERROR') {
        this.handleCorsError(error);
      } else if (error.message.includes('All CORS proxies failed')) {
        this.handleProxyFailure(error);
      } else {
        this.updateStatus(`Failed to create stream: ${error.message}`, 'error');
      }
      
      this.setButtonsState({ create: true });
      this.showLoadingInOutput(false);
    }
  }

  /**
   * Update stream parameters
   */
  async updateParams() {
    if (!this.daydreamAPI.isStreamActive()) {
      this.updateStatus('No active stream to update', 'error');
      return;
    }

    try {
      this.updateStatus('Updating AI parameters...', 'warning');
      
      const params = {
        prompt: document.getElementById('prompt').value || 'vibrant flower blooming in space',
        negativePrompt: document.getElementById('negPrompt').value || 'blurry, low quality, distorted',
        steps: parseInt(document.getElementById('steps').value) || 20,
        seed: parseInt(document.getElementById('seed').value) || 42
      };
      
      await this.daydreamAPI.updateStream(params);
      this.updateStatus('Parameters updated successfully! ✨', 'success');
      
    } catch (error) {
      console.error('Parameter update failed:', error);
      this.updateStatus(`Failed to update parameters: ${error.message}`, 'error');
    }
  }

  /**
   * Delete the current stream
   */
  async deleteStream() {
    if (!this.daydreamAPI.isStreamActive()) {
      this.updateStatus('No active stream to delete', 'error');
      return;
    }

    if (!confirm('Are you sure you want to delete the current stream?')) {
      return;
    }

    try {
      this.updateStatus('Deleting stream...', 'warning');
      
      // Stop status monitoring
      this.statusChecker.stop();
      
      // Delete stream
      await this.daydreamAPI.deleteStream();
      
      // Reset UI
      this.hideOutput();
      this.resetStreamInfo();
      this.setButtonsState({ 
        create: true, 
        update: false, 
        delete: false, 
        status: false 
      });
      
      this.updateStatus('Stream deleted successfully', 'info');
      
    } catch (error) {
      console.error('Stream deletion failed:', error);
      this.updateStatus(`Failed to delete stream: ${error.message}`, 'error');
    }
  }

  /**
   * Toggle microphone on/off
   */
  async toggleMic() {
    if (!this.audioEngine) {
      this.updateStatus('Audio engine not initialized', 'error');
      return;
    }

    const micBtn = document.getElementById('micBtn');
    const audioStatus = document.getElementById('audioStatus');

    try {
      if (this.audioEngine.isListening) {
        // Stop microphone
        this.audioEngine.stopMic();
        micBtn.textContent = '🎤 Start Microphone';
        audioStatus.textContent = 'Microphone stopped';
        audioStatus.className = 'status';
      } else {
        // Start microphone
        await this.audioEngine.startMic();
        micBtn.textContent = '🛑 Stop Microphone';
        audioStatus.textContent = 'Microphone active - Audio reactive mode';
        audioStatus.className = 'status success';
      }
    } catch (error) {
      console.error('Microphone toggle failed:', error);
      this.updateStatus(`Microphone error: ${error.message}`, 'error');
      audioStatus.textContent = `Microphone error: ${error.message}`;
      audioStatus.className = 'status error';
    }
  }

  /**
   * Check stream status manually
   */
  async checkStreamStatus() {
    if (!this.daydreamAPI.isStreamActive()) {
      this.updateStatus('No active stream', 'error');
      return;
    }

    try {
      this.updateStatus('Checking stream status...', 'info');
      const status = await this.daydreamAPI.getStreamStatus();
      this.handleStreamStatusUpdate(status);
      this.updateStatus(`Stream status: ${status.status}`, 'info');
    } catch (error) {
      console.error('Status check failed:', error);
      this.updateStatus(`Status check failed: ${error.message}`, 'error');
    }
  }

  /**
   * Handle stream status updates
   */
  handleStreamStatusUpdate(status) {
    const statusDisplay = document.getElementById('streamStatusDisplay');
    if (statusDisplay) {
      statusDisplay.textContent = status.status || 'Unknown';
      statusDisplay.className = this.getStatusClass(status.status);
    }
  }

  /**
   * Get CSS class for status
   */
  getStatusClass(status) {
    switch (status?.toLowerCase()) {
      case 'running':
      case 'active':
        return 'status-active';
      case 'starting':
      case 'initializing':
        return 'status-starting';
      case 'stopped':
      case 'inactive':
        return 'status-inactive';
      case 'error':
      case 'failed':
        return 'status-error';
      default:
        return 'status-unknown';
    }
  }

  /**
   * Update main status message
   */
  updateStatus(message, type = 'info') {
    const statusElement = document.getElementById('streamStatus');
    if (statusElement) {
      statusElement.textContent = message;
      statusElement.className = `status ${type}`;
    }
    console.log(`Status [${type}]:`, message);
  }

  /**
   * Set button states
   */
  setButtonsState(states) {
    if (states.create !== undefined) {
      const btn = document.getElementById('createBtn');
      if (btn) btn.disabled = !states.create;
    }
    
    if (states.update !== undefined) {
      const btn = document.getElementById('updateBtn');
      if (btn) btn.disabled = !states.update;
    }
    
    if (states.delete !== undefined) {
      const btn = document.getElementById('deleteBtn');
      if (btn) btn.disabled = !states.delete;
    }
    
    if (states.status !== undefined) {
      const btn = document.getElementById('statusBtn');
      if (btn) btn.disabled = !states.status;
    }
  }

  /**
   * Update stream information display
   */
  updateStreamInfo(streamInfo) {
    const streamIdDisplay = document.getElementById('streamIdDisplay');
    if (streamIdDisplay) {
      streamIdDisplay.textContent = streamInfo.streamId.substring(0, 12) + '...';
    }
    
    const statusDisplay = document.getElementById('streamStatusDisplay');
    if (statusDisplay) {
      statusDisplay.textContent = 'Starting...';
      statusDisplay.className = 'status-starting';
    }
  }

  /**
   * Reset stream information display
   */
  resetStreamInfo() {
    const streamIdDisplay = document.getElementById('streamIdDisplay');
    if (streamIdDisplay) {
      streamIdDisplay.textContent = 'Not created';
    }
    
    const statusDisplay = document.getElementById('streamStatusDisplay');
    if (statusDisplay) {
      statusDisplay.textContent = 'Inactive';
      statusDisplay.className = 'status-inactive';
    }
  }

  /**
   * Show output iframe
   */
  showOutput(playbackId) {
    const iframe = document.getElementById('outputFrame');
    const placeholder = document.getElementById('outputPlaceholder');
    const outputStatus = document.getElementById('outputStatus');
    
    if (iframe && placeholder && outputStatus) {
      iframe.src = `https://lvpr.tv/?v=${playbackId}&lowLatency=force`;
      iframe.style.display = 'block';
      placeholder.style.display = 'none';
      outputStatus.textContent = 'AI stream is live! 🚀';
      outputStatus.className = 'status success';
    }
  }

  /**
   * Hide output iframe
   */
  hideOutput() {
    const iframe = document.getElementById('outputFrame');
    const placeholder = document.getElementById('outputPlaceholder');
    const outputStatus = document.getElementById('outputStatus');
    
    if (iframe && placeholder && outputStatus) {
      iframe.style.display = 'none';
      iframe.src = '';
      placeholder.style.display = 'flex';
      outputStatus.textContent = 'Waiting for AI stream...';
      outputStatus.className = 'status';
    }
  }

  /**
   * Show/hide loading in output
   */
  showLoadingInOutput(show) {
    const spinner = document.querySelector('.loading-spinner');
    const placeholderText = document.querySelector('.placeholder-content p');
    
    if (spinner && placeholderText) {
      if (show) {
        spinner.style.display = 'block';
        placeholderText.textContent = 'Creating AI stream...';
      } else {
        spinner.style.display = 'none';
        placeholderText.textContent = 'AI stream will appear here once created';
      }
    }
  }

  /**
   * Check if we're on localhost and show CORS options
   */
  checkAndShowCorsOptions() {
    const isLocalhost = location.hostname === 'localhost' || 
                       location.hostname === '127.0.0.1' || 
                       location.hostname === '';
    const isHttp = location.protocol === 'http:';
    
    if (isLocalhost && isHttp) {
      const corsOptions = document.getElementById('corsOptions');
      if (corsOptions) {
        corsOptions.style.display = 'block';
        this.updateStatus('⚠️ Running on localhost - CORS proxy available if needed', 'warning');
      }
    }
  }

  /**
   * Handle proxy failure errors
   */
  handleProxyFailure(error) {
    console.log('🚨 All CORS Proxies Failed - Showing deployment solutions');
    
    this.updateStatus('All CORS proxies failed - Deploy to HTTPS recommended', 'error');
    
    // Show deployment-focused modal
    this.showDeploymentModal();
  }

  /**
   * Handle CORS errors with user-friendly solutions
   */
  handleCorsError(error) {
    console.log('🚨 CORS Error Detected - Showing solutions to user');
    
    const solutions = error.solutions || [
      'Deploy to HTTPS hosting (recommended)',
      'Use CORS proxy for development',
      'Run browser with disabled security (not recommended)',
      'Use browser extension'
    ];
    
    // Show detailed error message
    this.updateStatus('CORS Error: API blocked by browser security', 'error');
    
    // Create and show solutions modal
    this.showCorsModal(solutions);
  }

  /**
   * Show CORS solutions modal
   */
  showCorsModal(solutions) {
    // Create modal HTML
    const modal = document.createElement('div');
    modal.className = 'cors-modal';
    modal.innerHTML = `
      <div class="cors-modal-content">
        <h3>🚨 CORS Error - Solutions Available</h3>
        <p>The browser is blocking API requests due to CORS policy. Here are your options:</p>
        
        <div class="solutions-list">
          <div class="solution recommended" onclick="app.openDeploymentGuide()">
            <h4>✅ Recommended: Deploy to HTTPS</h4>
            <p>Deploy to GitHub Pages, Netlify, or Vercel for full functionality</p>
            <button class="btn small">View Deployment Guide</button>
          </div>
          
          <div class="solution" onclick="app.enableCorsProxy()">
            <h4>🔧 Development: Use CORS Proxy</h4>
            <p>Enable CORS proxy for local development (requires internet)</p>
            <button class="btn small secondary">Enable CORS Proxy</button>
          </div>
          
          <div class="solution advanced">
            <h4>⚠️ Advanced: Browser Settings</h4>
            <p>Launch Chrome with disabled security (not recommended for regular use):</p>
            <code>chrome --disable-web-security --user-data-dir=/tmp/chrome_dev</code>
          </div>
        </div>
        
        <div class="modal-actions">
          <button class="btn secondary" onclick="app.closeCorsModal()">Close</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add modal styles if not already present
    if (!document.getElementById('cors-modal-styles')) {
      const style = document.createElement('style');
      style.id = 'cors-modal-styles';
      style.textContent = `
        .cors-modal {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .cors-modal-content {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 2rem;
          border-radius: 15px;
          max-width: 600px;
          max-height: 80vh;
          overflow-y: auto;
          color: white;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        }
        .solutions-list {
          margin: 1.5rem 0;
        }
        .solution {
          background: rgba(255, 255, 255, 0.1);
          padding: 1rem;
          margin: 1rem 0;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .solution:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: translateY(-2px);
        }
        .solution.recommended {
          border: 2px solid #2ecc71;
        }
        .solution h4 {
          margin: 0 0 0.5rem 0;
        }
        .solution p {
          margin: 0.5rem 0;
          opacity: 0.9;
        }
        .solution code {
          background: rgba(0, 0, 0, 0.3);
          padding: 0.5rem;
          border-radius: 5px;
          display: block;
          margin: 0.5rem 0;
          font-family: monospace;
          word-break: break-all;
        }
        .modal-actions {
          text-align: center;
          margin-top: 1.5rem;
        }
      `;
      document.head.appendChild(style);
    }
  }

  /**
   * Close CORS modal
   */
  closeCorsModal() {
    const modal = document.querySelector('.cors-modal');
    if (modal) {
      modal.remove();
    }
  }

  /**
   * Enable CORS proxy for development
   */
  enableCorsProxy() {
    this.daydreamAPI.enableCorsProxy();
    const proxyName = this.daydreamAPI.corsProxies[0].replace('https://', '').split('/')[0];
    this.updateStatus(`CORS proxy enabled (${proxyName}) - try creating stream again`, 'info');
    this.closeCorsModal();
  }

  /**
   * Show deployment-focused modal when proxies fail
   */
  showDeploymentModal() {
    const modal = document.createElement('div');
    modal.className = 'cors-modal';
    modal.innerHTML = `
      <div class="cors-modal-content">
        <h3>🚨 CORS Proxies Failed - Time to Deploy! 🚀</h3>
        <p>All available CORS proxies are currently unavailable or blocked. The best solution is to deploy your app to HTTPS hosting:</p>
        
        <div class="solutions-list">
          <div class="solution recommended" onclick="app.deployToNetlify()">
            <h4>⚡ Instant: Netlify Drop</h4>
            <p>Drag & drop deployment in 30 seconds</p>
            <button class="btn small">Deploy Now</button>
          </div>
          
          <div class="solution recommended" onclick="app.deployToGitHub()">
            <h4>🐙 GitHub Pages</h4>
            <p>Free hosting with automatic HTTPS</p>
            <button class="btn small">Setup Guide</button>
          </div>
          
          <div class="solution" onclick="app.deployToVercel()">
            <h4>▲ Vercel</h4>
            <p>Professional hosting with global CDN</p>
            <button class="btn small secondary">Learn More</button>
          </div>

          <div class="solution advanced">
            <h4>🔧 Alternative: Browser Method</h4>
            <p>Launch Chrome with disabled security (temporary fix):</p>
            <code>chrome --disable-web-security --user-data-dir=/tmp/chrome_dev</code>
            <small style="color: #f39c12;">⚠️ Only for development, not recommended</small>
          </div>
        </div>
        
        <div class="modal-actions">
          <button class="btn secondary" onclick="app.closeCorsModal()">Close</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
  }

  /**
   * Deploy to Netlify guide
   */
  deployToNetlify() {
    this.closeCorsModal();
    window.open('https://app.netlify.com/drop', '_blank');
    alert(`Netlify Deployment Steps:

1. The Netlify Drop page is now open
2. Create a ZIP file of your project folder
3. Drag the ZIP file to the drop zone
4. Get instant HTTPS URL!

Your app will work perfectly with HTTPS! 🎉`);
  }

  /**
   * Deploy to GitHub guide
   */
  deployToGitHub() {
    this.closeCorsModal();
    alert(`GitHub Pages Deployment:

1. Create a new repository on GitHub
2. Upload all your project files
3. Go to Settings → Pages
4. Select 'Deploy from branch'
5. Choose 'main' branch
6. Access at: https://username.github.io/repository-name

Free HTTPS hosting! 🎉`);
  }

  /**
   * Deploy to Vercel guide
   */
  deployToVercel() {
    this.closeCorsModal();
    window.open('https://vercel.com', '_blank');
    alert(`Vercel Deployment:

1. Connect your GitHub repository to Vercel
2. Automatic deployment on every push
3. Global CDN and instant HTTPS
4. Perfect for production apps

Professional hosting made easy! 🚀`);
  }

  /**
   * Open deployment guide
   */
  openDeploymentGuide() {
    this.closeCorsModal();
    alert(`Deployment Options:

1. GitHub Pages (Free):
   - Push code to GitHub repository
   - Enable GitHub Pages in settings
   - Access via https://username.github.io/repo-name

2. Netlify (Free):
   - Drag & drop your project folder to netlify.com
   - Automatic HTTPS and deployment

3. Vercel (Free):
   - Connect GitHub repository to vercel.com
   - Automatic deployment on every push

All these platforms provide HTTPS automatically, solving CORS issues!`);
  }

  /**
   * Cleanup application resources
   */
  cleanup() {
    if (this.audioEngine) {
      this.audioEngine.destroy();
    }
    
    if (this.daydreamAPI) {
      this.daydreamAPI.cleanup();
    }
    
    if (this.statusChecker) {
      this.statusChecker.stop();
    }
  }
}

// Global functions for HTML onclick handlers
let app;

async function createStream() {
  if (app) await app.createStream();
}

async function updateParams() {
  if (app) await app.updateParams();
}

async function deleteStream() {
  if (app) await app.deleteStream();
}

async function toggleMic() {
  if (app) await app.toggleMic();
}

async function checkStreamStatus() {
  if (app) await app.checkStreamStatus();
}

function toggleVisualization() {
  if (app && app.audioEngine) {
    app.audioEngine.toggleVisualization();
  }
}

function resetCamera() {
  if (app && app.audioEngine) {
    app.audioEngine.resetCamera();
  }
}

function toggleCorsProxy() {
  const checkbox = document.getElementById('corsProxy');
  const proxyStatus = document.getElementById('proxyStatus');
  const proxyInfo = document.getElementById('proxyInfo');
  
  if (app && app.daydreamAPI) {
    if (checkbox.checked) {
      app.daydreamAPI.enableCorsProxy();
      proxyStatus.style.display = 'block';
      proxyInfo.textContent = '🔗 CORS proxy enabled - will try multiple services if needed';
    } else {
      app.daydreamAPI.disableCorsProxy();
      proxyStatus.style.display = 'none';
    }
  }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
  try {
    app = new DaydreamCanvasApp();
    await app.init();
  } catch (error) {
    console.error('Failed to initialize application:', error);
    const statusElement = document.getElementById('streamStatus');
    if (statusElement) {
      statusElement.textContent = `Initialization failed: ${error.message}`;
      statusElement.className = 'status error';
    }
  }
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (app) {
    app.cleanup();
  }
});

// Handle visibility changes (pause/resume when tab is hidden/visible)
document.addEventListener('visibilitychange', () => {
  if (app && app.audioEngine) {
    if (document.hidden) {
      // Optionally pause audio processing when tab is hidden
      console.log('Tab hidden - audio processing continues');
    } else {
      // Resume when tab becomes visible
      console.log('Tab visible - audio processing active');
    }
  }
});