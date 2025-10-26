# 🎨 Daydream AI Canvas

An interactive web application that combines audio-reactive visualizations with AI-generated streaming content using the Daydream API. Create stunning visual experiences that respond to your microphone input and generate real-time AI art.

## ✨ Features

- **Audio-Reactive Visualizations**: 3D graphics that respond to microphone input using Three.js
- **AI Streaming**: Real-time AI-generated video using Daydream's StreamDiffusion pipeline
- **WebRTC Integration**: Live streaming of canvas content to AI processing pipeline
- **Interactive Controls**: Real-time parameter adjustment for AI generation
- **Modern UI**: Beautiful glassmorphism design with responsive layout
- **Cross-Platform**: Works on desktop and mobile browsers

## 🚀 Quick Start

1. **Get API Key**: Sign up at [daydream.live](https://daydream.live) and get your API key
2. **Open the App**: Open `index.html` in a modern web browser
3. **Enter API Key**: Paste your Daydream API key in the configuration section
4. **Create Stream**: Click "Create AI Stream" to start
5. **Enable Audio**: Click "Start Microphone" for audio-reactive visuals
6. **Customize**: Adjust prompts, parameters, and audio reactivity

## 📁 Project Structure

```
canvas/
├── index.html          # Main HTML file with app structure
├── styles.css          # Complete CSS styling with animations
├── audio-engine.js     # Audio processing and 3D visualization
├── daydream-api.js     # Daydream API integration
├── app.js             # Main application controller
└── README.md          # This file
```

## 🔧 Technical Details

### Audio Engine
- **Web Audio API**: Real-time audio frequency analysis
- **Three.js 3D Graphics**: Hardware-accelerated 3D rendering
- **Fallback Support**: 2D Canvas fallback if WebGL unavailable
- **Frequency Analysis**: Bass, mid, and high frequency separation

### Daydream API Integration
- **Stream Management**: Create, update, delete streams
- **WebRTC Streaming**: Live canvas streaming via WHIP protocol
- **Parameter Control**: Real-time AI model parameter updates
- **Status Monitoring**: Automatic stream status checking

### Supported Browsers
- **Chrome/Edge**: Full WebRTC and Web Audio support
- **Firefox**: Full support with vendor prefixes
- **Safari**: Limited WebRTC support, basic functionality works
- **Mobile**: iOS Safari and Android Chrome supported

## 🎛️ Controls & Features

### API Configuration
- **API Key**: Your Daydream API key for authentication
- **Stream Management**: Create, update, and delete AI streams
- **Status Monitoring**: Real-time stream status updates

### Audio Controls
- **Microphone Toggle**: Enable/disable audio-reactive mode
- **Reactivity Slider**: Adjust audio sensitivity (0.1x - 3.0x)
- **Frequency Levels**: Real-time bass, mid, high, and overall levels

### AI Generation
- **Prompt**: Describe what you want the AI to generate
- **Negative Prompt**: Specify what to avoid in generation
- **Inference Steps**: Quality vs speed trade-off (1-50 steps)
- **Seed**: Control randomness (0 for random each time)

### Visualization
- **Toggle Mode**: Switch between flower and audio-reactive visuals
- **Reset Camera**: Return 3D camera to default position
- **Particle Effects**: Enhanced visual effects during audio mode

## 🔑 API Key Setup

1. Visit [daydream.live](https://daydream.live)
2. Sign up for an account
3. Navigate to your dashboard
4. Generate an API key
5. Copy and paste it into the app

## 📊 Stream Parameters

The app uses the following default AI model parameters:

```javascript
{
  model_id: 'stabilityai/sd-turbo',
  pipeline: 'live-video-to-video',
  num_inference_steps: 20,
  seed: 42,
  t_index_list: [0, 8, 17],
  controlnets: [
    {
      model_id: 'thibaud/controlnet-sd21-openpose-diffusers',
      conditioning_scale: 0.22,
      preprocessor: 'pose_tensorrt'
    },
    {
      model_id: 'thibaud/controlnet-sd21-canny-diffusers', 
      conditioning_scale: 0.18,
      preprocessor: 'canny'
    }
  ]
}
```

## 🎨 Customization

### Modifying Visualizations
Edit `audio-engine.js` to customize:
- 3D object shapes and materials
- Animation behaviors
- Color schemes and effects
- Particle system parameters

### Styling Changes
Edit `styles.css` to modify:
- Color gradients and themes
- Layout and responsive breakpoints
- Animation timing and effects
- Button and control styling

### API Parameters
Edit `daydream-api.js` to adjust:
- Default model parameters
- ControlNet configurations
- Stream creation settings
- Error handling behavior

## 🔍 Troubleshooting

### Common Issues

**CORS Errors (Most Common)**
- **Problem**: API blocked by browser when running on localhost
- **Solutions**: 
  1. **Deploy to HTTPS** (recommended) - use GitHub Pages, Netlify, or Vercel
  2. **Enable CORS proxy** in app settings (development only)
  3. See `CORS-TROUBLESHOOTING.md` for detailed solutions

**Microphone Not Working**
- Grant microphone permissions in browser
- Use HTTPS for microphone access
- Check browser audio settings

**Stream Creation Fails**
- Verify API key is correct
- Check network connectivity
- Ensure sufficient API credits
- See CORS solutions above if on localhost

**WebRTC Connection Issues**
- Try refreshing the page
- Check firewall settings
- Use supported browser version

**Performance Issues**
- Reduce inference steps
- Lower canvas resolution
- Disable unnecessary visual effects

### Browser Compatibility
- **Best**: Chrome/Edge (full WebRTC support)
- **Good**: Firefox (may need HTTPS for microphone)
- **Limited**: Safari (basic functionality only)

## 📱 Mobile Support

The app is responsive and works on mobile devices:
- Touch-friendly controls
- Responsive grid layout
- Optimized canvas size
- Battery-conscious settings

## 🔐 Security & Privacy

- API keys are stored locally only
- Microphone access requires user permission
- No audio data is stored or transmitted
- WebRTC connections are encrypted

## 🚀 Performance Tips

1. **Use Chrome/Edge** for best WebRTC performance
2. **Lower inference steps** for faster generation
3. **Reduce audio reactivity** to save CPU
4. **Close other tabs** for better performance
5. **Use HTTPS** for all features to work

## 📖 API Documentation

For detailed API documentation, visit:
- [Create Stream](https://docs.daydream.live/api-reference/create-stream.md)
- [Update Stream](https://docs.daydream.live/api-reference/update-stream.md)
- [Stream Status](https://docs.daydream.live/api-reference/stream-status.md)

## 🤝 Contributing

This is a demonstration app. To contribute:
1. Fork the repository
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

This project is for educational and demonstration purposes. Check Daydream's terms of service for API usage guidelines.

## 🆘 Support

For issues with:
- **App functionality**: Check browser console for errors
- **Daydream API**: Contact [Daydream support](https://daydream.live/support)
- **Browser compatibility**: Update to latest browser version

---

Built with ❤️ using the [Daydream API](https://daydream.live) | [Documentation](https://docs.daydream.live)