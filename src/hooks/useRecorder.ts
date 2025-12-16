import { useState } from "react";
import { startMicrophone, stopMicrophone } from "../audio/microphone";
import {
  connectDeepgram,
  disconnectDeepgram,
  sendAudio,
} from "../transcription/deepgram";

export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);

  const start = async () => {
    try {
      setError(null);
      setTranscript("");
      
      await connectDeepgram(
        (text) => {
          setTranscript((prev) => prev + " " + text);
        },
        (err) => {
          setError(err.message);
          stop();
        }
      );
      
      await startMicrophone(sendAudio);
      setRecording(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start recording");
      setRecording(false);
    }
  };

  const stop = () => {
    stopMicrophone();
    disconnectDeepgram();
    setRecording(false);
  };

  const clear = () => {
    setTranscript("");
    setError(null);
  };

  return { recording, transcript, error, start, stop, clear };
}