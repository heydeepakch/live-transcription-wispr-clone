# Wispr Flow Clone

A voice-to-text desktop application built with Tauri, React, and Deepgram. This application provides real-time speech-to-text transcription with low latency.

## Setup Instructions

### Prerequisites

1. Rust and Cargo: Install from https://rustup.rs/
2. Node.js and npm: Install from https://nodejs.org/
3. Deepgram API Key: Sign up at https://console.deepgram.com/ to get your key.

### Environment Configuration

The application retrieves the Deepgram API key from the system environment for security.

#### Windows (PowerShell)

```powershell
$env:DEEPGRAM_API_KEY="your_api_key_here"
```

#### Linux/macOS

```bash
export DEEPGRAM_API_KEY="your_api_key_here"
```

Alternatively, you can create a .env file in the src-tauri directory (requires dotenv crate setup in Rust, currently configured for direct environment variable access).

### Installation and Running

1. Clone the repository and navigate to the project directory:

```bash
cd wispr-flow-clone
```

2. Install dependencies:

```bash
npm install
```

3. Run the application in development mode:

```bash
npm run tauri:dev
```

## Architectural Decisions

### Desktop Shell: Tauri

Tauri was chosen for the desktop shell to provide a native experience with a smaller bundle size and better performance compared to Electron. It allows for secure integration with the operating system.

### Frontend: React and TypeScript

React is used for building the user interface due to its component-based architecture and robust ecosystem. TypeScript provides static typing, which improves code reliability and developer productivity.

### Transcription: Deepgram API

Deepgram provides high-accuracy, low-latency speech recognition. The application uses Deepgram's real-time streaming API via WebSockets to provide instant feedback to the user.

### Audio Capture: MediaDevices API

Audio capture is handled in the frontend using the browser's MediaDevices API. This approach simplifies the audio pipeline while remaining highly reliable for capturing microphone input.

### Security: Backend Key Management

The Deepgram API key is handled by the Tauri Rust backend. The frontend requests the key via a Tauri command, ensuring the key is not hardcoded in the client-side JavaScript.

## Known Limitations

1. Internet Connection: The application requires an active internet connection to communicate with the Deepgram API.
2. Mono Audio: Audio is captured in single-channel (mono) at 16kHz, which is optimized for voice but may not be suitable for other audio types.
3. API Quotas: Transcription is subject to Deepgram's API usage limits and quotas.
4. Noise Sensitivity: Accuracy can be affected by high levels of background noise or low-quality microphone hardware.
