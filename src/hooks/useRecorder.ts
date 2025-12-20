import { useState, useEffect, useCallback, useRef } from "react";
import {
  startMicrophone,
  stopMicrophone,
  checkMicrophonePermission,
} from "../audio/microphone";
import {
  connectDeepgram,
  disconnectDeepgram,
  sendAudio,
} from "../transcription/deepgram";
import { checkInternet } from "../utils/network";

export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const retryCountRef = useRef(0);
  const retryTimeoutRef = useRef<number | null>(null);
  const recordingRef = useRef(false); // Track recording state in ref to avoid stale closures
  const maxRetries = 10;

  // Update the ref whenever recording state changes
  useEffect(() => {
    recordingRef.current = recording;
  }, [recording]);

  // Handle retry logic - no dependencies to avoid circular issues
  const handleRetry = useCallback(async () => {
    // Use ref to get current recording state
    if (!recordingRef.current) {
      console.log("⏹️ Not recording, skipping retry");
      return;
    }

    // Clear any existing retry timeout
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
    }

    if (retryCountRef.current < maxRetries) {
      setIsReconnecting(true);
      const delay = Math.min(1000 * Math.pow(2, retryCountRef.current), 15000);
      const nextAttempt = retryCountRef.current + 1;

      console.log(
        `🔄 Retry attempt ${nextAttempt}/${maxRetries} in ${delay}ms`
      );
      setStatusMessage(
        `Reconnecting in ${(delay / 1000).toFixed(
          0
        )}s... (Attempt ${nextAttempt}/${maxRetries})`
      );

      retryTimeoutRef.current = window.setTimeout(async () => {
        retryCountRef.current++;

        // Double-check we're still recording
        if (!recordingRef.current) {
          console.log("⏹️ Recording stopped during retry, aborting");
          return;
        }

        // Check if we have internet first
        setStatusMessage("Checking internet connection...");
        const hasInternet = await checkInternet();

        if (hasInternet) {
          console.log("✅ Internet available, attempting to reconnect...");
          attemptConnection();
        } else {
          console.log("❌ No internet connection detected");
          setStatusMessage("No internet connection. Retrying...");
          handleRetry(); // Try again with exponential backoff
        }
      }, delay);
    } else {
      setError(
        "Could not restore connection after multiple attempts. Please check your internet and restart."
      );
      setStatusMessage("Connection failed");
      setIsReconnecting(false);
    }
  }, []); // Empty deps - uses refs for current state

  const attemptConnection = useCallback(async () => {
    try {
      setStatusMessage("Connecting to Deepgram...");

      await connectDeepgram(
        (text) => setTranscript((prev) => prev + " " + text),
        (err) => {
          console.error("Deepgram Error:", err);
          setStatusMessage(`Connection error: ${err.message}`);
          // Use setTimeout to avoid calling handleRetry synchronously
          setTimeout(() => handleRetry(), 0);
        },
        () => {
          // onConnected callback
          console.log("✅ Successfully connected to Deepgram");
          retryCountRef.current = 0;
          setIsReconnecting(false);
          setError(null);
          setStatusMessage("");
        }
      );
    } catch (err) {
      console.error("Connection attempt failed:", err);
      setStatusMessage(
        `Failed to connect: ${
          err instanceof Error ? err.message : "Unknown error"
        }`
      );
      // Use setTimeout to avoid calling handleRetry synchronously
      setTimeout(() => handleRetry(), 0);
    }
  }, [handleRetry]);

  // Monitor network state changes
  useEffect(() => {
    const handleOnline = async () => {
      console.log("🌐 Browser reports network is back online");

      if (recordingRef.current && isReconnecting) {
        setStatusMessage("Network detected, verifying connection...");

        // Verify we actually have internet, not just local network
        const hasInternet = await checkInternet();
        if (hasInternet) {
          console.log("✅ Internet confirmed, reconnecting...");
          retryCountRef.current = 0; // Reset retry count

          // Clear any pending retry timeout
          if (retryTimeoutRef.current) {
            clearTimeout(retryTimeoutRef.current);
            retryTimeoutRef.current = null;
          }

          attemptConnection();
        } else {
          console.log("⚠️ Local network only, no internet access yet");
          setStatusMessage("Local network only, waiting for internet...");
        }
      }
    };

    const handleOffline = () => {
      console.log("📡 Browser reports network is OFFLINE");

      if (recordingRef.current) {
        setStatusMessage("Network disconnected, will retry when online...");
        setIsReconnecting(true);

        // Trigger retry mechanism
        setTimeout(() => handleRetry(), 100);
      }
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [isReconnecting, attemptConnection, handleRetry]);

  const start = async () => {
    try {
      console.log("🎬 Starting recording session...");
      setError(null);
      setTranscript("");
      setStatusMessage("Initializing...");
      retryCountRef.current = 0;

      // Check microphone permission first
      const permissionStatus = await checkMicrophonePermission();
      if (permissionStatus === "denied") {
        throw new Error(
          "Microphone permission was previously denied. Please enable it in your browser settings (click the lock icon in the address bar)."
        );
      }

      // Start microphone first
      console.log("🎤 Starting microphone...");
      setStatusMessage("Requesting microphone access...");
      await startMicrophone(sendAudio);
      setRecording(true);
      console.log("✅ Microphone started, recording state set to true");

      // Then connect to Deepgram
      console.log("🔗 Attempting Deepgram connection...");
      await attemptConnection();
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to start recording";
      console.error("❌ Failed to start:", errorMsg);
      setError(errorMsg);
      setStatusMessage("");
      stop();
    }
  };

  const stop = () => {
    console.log("⏹️ Stopping recording session...");

    // Clear any pending retry timeouts
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }

    // Clear error state before disconnecting
    setError(null);

    stopMicrophone();
    disconnectDeepgram();
    setRecording(false);
    setIsReconnecting(false);
    setStatusMessage("");
    retryCountRef.current = 0;

    console.log("✅ Recording stopped successfully");
  };

  const clear = () => {
    setTranscript("");
    setError(null);
  };

  return {
    recording,
    isReconnecting,
    transcript,
    error,
    statusMessage,
    start,
    stop,
    clear,
  };
}
