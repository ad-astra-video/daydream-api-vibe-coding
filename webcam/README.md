# Daydream Live Stream Studio

A user-friendly web application for streaming your webcam through the Daydream AI video transformation pipeline.

## Features

- 🎬 **Real-time webcam streaming** via WebRTC
- ✨ **AI-powered video transformation** using Daydream's StreamDiffusion pipeline
- 🎨 **Interactive controls** for prompts, inference steps, and ControlNet parameters
- 📱 **Responsive design** that works on desktop and mobile
- 🔧 **Live parameter updates** without restarting the stream

## Quick Start

1. **Get your API key** from the [Daydream API Dashboard](https://app.daydream.live/dashboard/api-keys)

2. **Start the local server** (required to avoid CORS issues):
   ```bash
   python -m http.server 8000
   ```
   
   Or if you have Python 3:
   ```bash
   python3 -m http.server 8000
   ```

3. **Open in browser**: Visit `http://localhost:8000`

4. **Enter your API key** in the configuration section

5. **Click "Start Stream"** to begin webcam capture and AI transformation

6. **Adjust parameters** in real-time using the controls panel

## Controls Explained

### Creative Controls
- **Transformation Prompt**: Describe how you want your video transformed (e.g., "superhero", "anime character", "oil painting")
- **Negative Prompt**: Specify what to avoid in the output
- **Quality vs Speed**: Higher inference steps = better quality but slower processing
- **Random Seed**: Change for different variations of the same prompt

### ControlNet Settings
- **Pose Detection**: Maintains human body and hand poses
- **Soft Edges (HED)**: Preserves smooth edges and contours
- **Sharp Edges (Canny)**: Maintains crisp edges and detailed outlines
- **Depth Estimation**: Preserves 3D structure and spatial depth
- **Color Preservation**: Maintains the original color palette

Adjust the "Strength" slider for each ControlNet to control how much influence it has on the output.

## Troubleshooting

- **CORS errors**: Make sure you're running the local HTTP server and accessing via `localhost`
- **Webcam not working**: Check browser permissions for camera access
- **API errors**: Verify your API key is correct and has sufficient credits
- **Stream not starting**: Check browser console for detailed error messages

## Browser Requirements

- Modern browser with WebRTC support (Chrome, Firefox, Safari, Edge)
- Camera and microphone permissions
- JavaScript enabled

## Notes

- The application uses WebRTC only (no HLS) as requested
- CORS proxy (`https://corsproxy.io/`) is used for API calls from localhost
- The iframe player automatically uses low-latency mode for real-time streaming