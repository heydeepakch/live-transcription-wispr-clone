let audioContext: AudioContext | null = null;
let processor: ScriptProcessorNode | null = null;
let source: MediaStreamAudioSourceNode | null = null;
let mediaStream: MediaStream | null = null;

export async function startMicrophone(
  onAudioData: (data: Int16Array) => void
): Promise<void> {
  try {
    // Check if browser supports getUserMedia
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error(
        "Your browser doesn't support microphone access. Please use a modern browser like Chrome, Firefox, or Edge."
      );
    }

    console.log("🎤 Requesting microphone permission...");

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        sampleRate: 16000,
        echoCancellation: true,
        noiseSuppression: true,
      },
    });

    console.log("✅ Microphone permission granted");
    mediaStream = stream;

    audioContext = new AudioContext({ sampleRate: 16000 });
    source = audioContext.createMediaStreamSource(stream);
    processor = audioContext.createScriptProcessor(4096, 1, 1);

    source.connect(processor);
    processor.connect(audioContext.destination);

    processor.onaudioprocess = (event) => {
      const floatData = event.inputBuffer.getChannelData(0);
      const pcmData = floatTo16BitPCM(floatData);
      onAudioData(pcmData);
    };
  } catch (error) {
    console.error("Failed to start microphone:", error);

    // Provide user-friendly error messages based on error type
    if (error instanceof Error) {
      // Check the error name to determine the specific issue
      switch (error.name) {
        case "NotAllowedError":
        case "PermissionDeniedError":
          throw new Error(
            "Microphone permission denied. Please allow microphone access in your browser settings and try again."
          );

        case "NotFoundError":
        case "DevicesNotFoundError":
          throw new Error(
            "No microphone found. Please connect a microphone and try again."
          );

        case "NotReadableError":
        case "TrackStartError":
          throw new Error(
            "Microphone is already in use by another application. Please close other apps using the microphone and try again."
          );

        case "OverconstrainedError":
        case "ConstraintNotSatisfiedError":
          throw new Error(
            "Your microphone doesn't support the required audio settings. Please try a different microphone."
          );

        case "TypeError":
          throw new Error(
            "Invalid microphone configuration. Please refresh the page and try again."
          );

        case "SecurityError":
          throw new Error(
            "Microphone access blocked by security policy. Please ensure you're using HTTPS or localhost."
          );

        default:
          throw new Error(`Microphone error: ${error.message}`);
      }
    }

    throw new Error(
      "Failed to access microphone. Please check your browser permissions."
    );
  }
}

export function stopMicrophone(): void {
  // Stop all media stream tracks to release the microphone
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => {
      track.stop();
      console.log("🛑 Microphone track stopped");
    });
    mediaStream = null;
  }

  if (processor) {
    processor.disconnect();
    processor = null;
  }
  if (source) {
    source.disconnect();
    source = null;
  }
  if (audioContext) {
    audioContext.close();
    audioContext = null;
  }
}

function floatTo16BitPCM(float32Array: Float32Array): Int16Array {
  const pcm16 = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return pcm16;
}

/**
 * Check if microphone permission has been granted
 * Returns: 'granted', 'denied', 'prompt', or 'unsupported'
 */
export async function checkMicrophonePermission(): Promise<string> {
  try {
    // Check if Permissions API is supported
    if (!navigator.permissions) {
      return "unsupported";
    }

    const result = await navigator.permissions.query({
      name: "microphone" as PermissionName,
    });
    console.log(`🎤 Microphone permission status: ${result.state}`);
    return result.state;
  } catch (error) {
    console.warn("Permissions API not fully supported:", error);
    return "unsupported";
  }
}
