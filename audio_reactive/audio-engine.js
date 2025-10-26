/**
 * AudioEngine - Handles audio processing and 3D visualization
 * Creates an interactive audio-reactive canvas using Three.js
 */
class AudioEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audioContext = null;
    this.analyser = null;
    this.dataArray = null;
    this.source = null;
    this.micStream = null;
    this.isListening = false;
    this.reactivity = 1.0;
    this.levels = { low: 0, mid: 0, high: 0, overall: 0 };
    this.visualizationMode = 'flower'; // 'flower' or 'audioReactive'
    
    // Initialize rendering system
    this.initThreeJS() || this.initFallback();
    this.animate();
  }

  /**
   * Initialize Three.js 3D rendering system
   */
  initThreeJS() {
    try {
      // Scene setup
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(
        75,
        this.canvas.width / this.canvas.height,
        0.1,
        1000
      );
      
      this.renderer = new THREE.WebGLRenderer({ 
        canvas: this.canvas, 
        antialias: true,
        alpha: true
      });
      
      this.renderer.setSize(this.canvas.width, this.canvas.height);
      this.renderer.setClearColor(0x1a1a2e, 1.0);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      // Create 3D objects
      this.createObjects();
      this.setupLighting();
      
      this.camera.position.set(0, 0, 5);
      this.camera.lookAt(0, 0, 0);
      
      console.log('Three.js initialized successfully');
      return true;
    } catch (error) {
      console.warn('Three.js initialization failed, falling back to 2D canvas:', error);
      return false;
    }
  }

  /**
   * Create 3D objects for visualization
   */
  createObjects() {
    // Flower visualization (default mode)
    this.flower = new THREE.Group();
    
    // Flower center
    const centerGeometry = new THREE.SphereGeometry(0.3, 16, 16);
    const centerMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xffd700,
      shininess: 100,
      specular: 0x111111
    });
    const center = new THREE.Mesh(centerGeometry, centerMaterial);
    center.castShadow = true;
    this.flower.add(center);

    // Flower petals
    this.petals = [];
    for (let i = 0; i < 8; i++) {
      const petalGeometry = new THREE.SphereGeometry(0.2, 12, 12);
      const petalMaterial = new THREE.MeshPhongMaterial({ 
        color: new THREE.Color().setHSL((i / 8) * 0.1 + 0.8, 0.8, 0.6),
        shininess: 80
      });
      const petal = new THREE.Mesh(petalGeometry, petalMaterial);
      
      const angle = (i / 8) * Math.PI * 2;
      petal.position.set(
        Math.cos(angle) * 0.8, 
        Math.sin(angle * 0.5) * 0.1, 
        Math.sin(angle) * 0.8
      );
      petal.scale.set(1, 0.5, 1);
      petal.castShadow = true;
      
      this.petals.push(petal);
      this.flower.add(petal);
    }

    this.scene.add(this.flower);

    // Audio-reactive sphere (for microphone mode)
    this.sphereGeometry = new THREE.SphereGeometry(1, 64, 64);
    this.sphereMaterial = new THREE.MeshPhongMaterial({
      color: 0x4fc3f7,
      metalness: 0.8,
      roughness: 0.2,
      shininess: 100,
      transparent: true,
      opacity: 0.9
    });
    
    this.audioSphere = new THREE.Mesh(this.sphereGeometry, this.sphereMaterial);
    this.audioSphere.visible = false;
    this.audioSphere.castShadow = true;
    this.scene.add(this.audioSphere);
    
    // Store original vertex positions for deformation
    this.originalPositions = this.sphereGeometry.attributes.position.array.slice();

    // Particle system for enhanced visuals
    this.createParticleSystem();
  }

  /**
   * Create particle system for enhanced visual effects
   */
  createParticleSystem() {
    const particleCount = 200;
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 10;
      positions[i + 1] = (Math.random() - 0.5) * 10;
      positions[i + 2] = (Math.random() - 0.5) * 10;

      colors[i] = Math.random();
      colors[i + 1] = Math.random();
      colors[i + 2] = Math.random();
    }

    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particles.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.6
    });

    this.particleSystem = new THREE.Points(particles, particleMaterial);
    this.particleSystem.visible = false;
    this.scene.add(this.particleSystem);
  }

  /**
   * Setup scene lighting
   */
  setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    this.scene.add(ambientLight);

    // Main directional light
    const mainLight = new THREE.DirectionalLight(0xffffff, 1);
    mainLight.position.set(5, 5, 5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    this.scene.add(mainLight);

    // Colored accent lights
    const accentLight1 = new THREE.PointLight(0xff6b6b, 0.5, 10);
    accentLight1.position.set(-3, 2, 3);
    this.scene.add(accentLight1);

    const accentLight2 = new THREE.PointLight(0x4ecdc4, 0.5, 10);
    accentLight2.position.set(3, -2, 3);
    this.scene.add(accentLight2);
  }

  /**
   * Fallback to 2D canvas rendering if Three.js fails
   */
  initFallback() {
    this.fallback = true;
    console.log('Using 2D canvas fallback');
  }

  /**
   * Initialize Web Audio API for microphone input
   */
  async initAudio() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.8;
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
      
      console.log('Audio context initialized');
    } catch (error) {
      throw new Error(`Audio initialization failed: ${error.message}`);
    }
  }

  /**
   * Start microphone input and audio analysis
   */
  async startMic() {
    try {
      await this.initAudio();
      this.stopMic(); // Stop any existing stream
      
      const constraints = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      };
      
      this.micStream = await navigator.mediaDevices.getUserMedia(constraints);
      this.source = this.audioContext.createMediaStreamSource(this.micStream);
      this.source.connect(this.analyser);
      
      this.isListening = true;
      this.visualizationMode = 'audioReactive';
      
      // Show audio-reactive elements
      if (!this.fallback) {
        this.audioSphere.visible = true;
        this.flower.visible = false;
        this.particleSystem.visible = true;
      }
      
      console.log('Microphone started successfully');
      return true;
    } catch (error) {
      console.error('Microphone access failed:', error);
      throw error;
    }
  }

  /**
   * Stop microphone input
   */
  stopMic() {
    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
      this.micStream = null;
    }
    
    if (this.source) {
      this.source.disconnect();
      this.source = null;
    }
    
    this.isListening = false;
    this.visualizationMode = 'flower';
    
    // Show flower visualization
    if (!this.fallback) {
      this.audioSphere.visible = false;
      this.flower.visible = true;
      this.particleSystem.visible = false;
    }
    
    console.log('Microphone stopped');
  }

  /**
   * Analyze audio frequencies and update levels
   */
  analyzeAudio() {
    if (!this.analyser || !this.dataArray) return;
    
    this.analyser.getByteFrequencyData(this.dataArray);

    const len = this.dataArray.length;
    const lowEnd = Math.floor(len * 0.2);
    const midEnd = Math.floor(len * 0.7);

    let low = 0, mid = 0, high = 0, overall = 0;

    // Calculate frequency band levels
    for (let i = 0; i < len; i++) {
      const val = this.dataArray[i] / 255;
      overall += val;
      
      if (i < lowEnd) {
        low += val;
      } else if (i < midEnd) {
        mid += val;
      } else {
        high += val;
      }
    }

    // Normalize levels
    this.levels = {
      low: low / lowEnd,
      mid: mid / (midEnd - lowEnd),
      high: high / (len - midEnd),
      overall: overall / len
    };

    // Apply reactivity multiplier
    Object.keys(this.levels).forEach(key => {
      this.levels[key] *= this.reactivity;
      this.levels[key] = Math.min(this.levels[key], 1); // Clamp to 1
    });

    this.updateUI();
  }

  /**
   * Update UI elements with current audio levels
   */
  updateUI() {
    ['low', 'mid', 'high', 'overall'].forEach(level => {
      const percentage = Math.round(this.levels[level] * 100);
      const levelElement = document.getElementById(level + 'Level');
      const valueElement = document.getElementById(level + 'Val');
      
      if (levelElement && valueElement) {
        levelElement.style.width = percentage + '%';
        valueElement.textContent = percentage;
      }
    });
  }

  /**
   * Main animation loop
   */
  animate() {
    requestAnimationFrame(() => this.animate());

    if (this.isListening) {
      this.analyzeAudio();
      
      if (this.fallback) {
        this.drawFallbackAudioReactive();
      } else {
        this.updateThreeJSAudioReactive();
      }
    } else {
      if (this.fallback) {
        this.drawFallbackDefault();
      } else {
        this.animateFlower();
      }
    }

    // Render 3D scene
    if (!this.fallback) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  /**
   * Update Three.js objects based on audio input
   */
  updateThreeJSAudioReactive() {
    const time = Date.now() * 0.001;
    
    // Deform audio sphere based on audio levels
    if (this.audioSphere.visible) {
      const positions = this.sphereGeometry.attributes.position.array;
      
      for (let i = 0; i < positions.length; i += 3) {
        const originalX = this.originalPositions[i];
        const originalY = this.originalPositions[i + 1];
        const originalZ = this.originalPositions[i + 2];
        
        // Create wave-like deformation
        const deformationFactor = 1 + (this.levels.overall * 0.3) + 
          (Math.sin(time * 2 + originalY * 5) * this.levels.high * 0.1) +
          (Math.cos(time * 1.5 + originalX * 3) * this.levels.mid * 0.1);
        
        positions[i] = originalX * deformationFactor;
        positions[i + 1] = originalY * deformationFactor;
        positions[i + 2] = originalZ * deformationFactor;
      }
      
      this.sphereGeometry.attributes.position.needsUpdate = true;
      
      // Rotate and color change
      this.audioSphere.rotation.x += 0.01 + (this.levels.overall * 0.02);
      this.audioSphere.rotation.y += 0.015 + (this.levels.overall * 0.03);
      
      // Dynamic color based on audio
      const hue = (this.levels.overall * 360 + time * 50) % 360;
      this.sphereMaterial.color.setHSL(hue / 360, 0.8, 0.6);
    }

    // Animate particles
    if (this.particleSystem.visible) {
      this.particleSystem.rotation.y += 0.005 + (this.levels.overall * 0.01);
      
      const positions = this.particleSystem.geometry.attributes.position.array;
      const colors = this.particleSystem.geometry.attributes.color.array;
      
      for (let i = 0; i < positions.length; i += 3) {
        // Subtle movement based on audio
        positions[i + 1] += (Math.random() - 0.5) * this.levels.overall * 0.1;
        
        // Color variation
        const colorIntensity = this.levels.overall;
        colors[i] = colorIntensity;
        colors[i + 1] = colorIntensity * 0.8;
        colors[i + 2] = colorIntensity * 0.6;
      }
      
      this.particleSystem.geometry.attributes.position.needsUpdate = true;
      this.particleSystem.geometry.attributes.color.needsUpdate = true;
    }
  }

  /**
   * Animate flower when no audio input
   */
  animateFlower() {
    if (!this.flower.visible) return;
    
    const time = Date.now() * 0.001;
    
    // Gentle rotation
    this.flower.rotation.y += 0.005;
    this.flower.rotation.z = Math.sin(time * 0.5) * 0.1;
    
    // Animate petals
    this.petals.forEach((petal, index) => {
      const offset = index * 0.2;
      petal.scale.y = 0.5 + Math.sin(time + offset) * 0.1;
      petal.rotation.z = Math.sin(time * 0.3 + offset) * 0.2;
    });
  }

  /**
   * Fallback 2D audio-reactive visualization
   */
  drawFallbackAudioReactive() {
    const ctx = this.ctx;
    const width = this.canvas.width;
    const height = this.canvas.height;
    
    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#16213e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const time = Date.now() * 0.001;

    // Draw audio waveform
    ctx.strokeStyle = `hsl(${(this.levels.overall * 360) % 360}, 80%, 60%)`;
    ctx.lineWidth = 3 + this.levels.overall * 5;
    ctx.beginPath();

    for (let x = 0; x < width; x += 2) {
      const frequency = (x / width) * Math.PI * 8;
      const wave = Math.sin(frequency + time * 2) * this.levels.overall * 50;
      const bassWave = Math.sin(frequency * 0.5 + time) * this.levels.low * 30;
      const y = centerY + wave + bassWave;
      
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Draw frequency circles
    ['low', 'mid', 'high'].forEach((freq, index) => {
      const radius = 20 + this.levels[freq] * 60;
      const hue = (index * 120 + time * 50) % 360;
      
      ctx.beginPath();
      ctx.arc(centerX + (index - 1) * 100, centerY, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `hsla(${hue}, 70%, 60%, 0.7)`;
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }

  /**
   * Fallback 2D default visualization
   */
  drawFallbackDefault() {
    const ctx = this.ctx;
    const width = this.canvas.width;
    const height = this.canvas.height;
    
    // Clear with black background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const time = Date.now() * 0.001;

    // Draw simple animated flower
    const petals = 8;
    const radius = 50;
    
    for (let i = 0; i < petals; i++) {
      const angle = (i / petals) * Math.PI * 2 + time * 0.5;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${(i * 45 + time * 20) % 360}, 70%, 60%)`;
      ctx.fill();
    }

    // Draw center
    ctx.beginPath();
    ctx.arc(centerX, centerY, 25, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd700';
    ctx.fill();
  }

  /**
   * Toggle between visualization modes
   */
  toggleVisualization() {
    if (this.isListening) {
      return; // Don't toggle while listening to audio
    }
    
    this.visualizationMode = this.visualizationMode === 'flower' ? 'particle' : 'flower';
    
    if (!this.fallback) {
      if (this.visualizationMode === 'particle') {
        this.flower.visible = false;
        this.particleSystem.visible = true;
      } else {
        this.flower.visible = true;
        this.particleSystem.visible = false;
      }
    }
  }

  /**
   * Reset camera to default position
   */
  resetCamera() {
    if (!this.fallback && this.camera) {
      this.camera.position.set(0, 0, 5);
      this.camera.lookAt(0, 0, 0);
    }
  }

  /**
   * Update reactivity level
   */
  setReactivity(value) {
    this.reactivity = Math.max(0.1, Math.min(3.0, value));
  }

  /**
   * Cleanup resources
   */
  destroy() {
    this.stopMic();
    
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
    }
    
    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}