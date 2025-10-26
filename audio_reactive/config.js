/**
 * Development Configuration
 * Adjust these settings for local development
 */
const DEV_CONFIG = {
  // API Configuration
  api: {
    baseUrl: 'https://api.daydream.live/v1',
    defaultPipelineId: 'pip_qpUgXycjWF6YMeSL',
    timeout: 30000, // 30 seconds
  },
  
  // Audio Engine Settings
  audio: {
    fftSize: 512,
    smoothingTimeConstant: 0.8,
    defaultReactivity: 1.0,
    maxReactivity: 3.0,
    minReactivity: 0.1,
  },
  
  // Canvas Settings
  canvas: {
    width: 512,
    height: 384,
    fps: 30,
    antialias: true,
  },
  
  // WebRTC Configuration
  webrtc: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ],
    streamConfig: {
      video: {
        width: 512,
        height: 384,
        frameRate: 30
      }
    }
  },
  
  // AI Model Default Parameters
  aiDefaults: {
    model_id: 'stabilityai/sd-turbo',
    prompt: 'vibrant flower blooming in space',
    negative_prompt: 'blurry, low quality, distorted, ugly',
    num_inference_steps: 20,
    seed: 42,
    t_index_list: [0, 8, 17], // Must not exceed 50
    controlnets: [
      {
        conditioning_scale: 0.22,
        enabled: true,
        model_id: 'thibaud/controlnet-sd21-openpose-diffusers',
        preprocessor: 'pose_tensorrt'
      },
      {
        conditioning_scale: 0.18,
        enabled: true,
        model_id: 'thibaud/controlnet-sd21-canny-diffusers',
        preprocessor: 'canny'
      }
    ]
  },
  
  // UI Settings
  ui: {
    statusCheckInterval: 10000, // 10 seconds
    autoUpdateDelay: 2000, // 2 seconds after stream creation
    animationDuration: 300, // CSS transition duration
  },
  
  // Development Features
  debug: {
    enableConsoleLogging: true,
    showWebRTCStats: false,
    enablePerformanceMonitoring: false,
    verboseAudioAnalysis: false,
  },
  
  // Performance Settings
  performance: {
    maxParticles: 200,
    targetFPS: 60,
    enableShadows: true,
    enableAntialiasing: true,
  }
};

// Export configuration
if (typeof window !== 'undefined') {
  window.DEV_CONFIG = DEV_CONFIG;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = DEV_CONFIG;
}