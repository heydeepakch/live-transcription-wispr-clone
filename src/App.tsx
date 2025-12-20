import { useRecorder } from "./hooks/useRecorder";
import RecorderButton from "./ui/RecorderButton";
import TranscriptView from "./ui/TranscriptView";
import "./App.css";
import { useState, useEffect } from "react";

function App() {
  const {
    recording,
    isReconnecting,
    transcript,
    error,
    statusMessage,
    start,
    stop,
    clear,
  } = useRecorder();

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      console.log("App: Browser online event");
      setIsOnline(true);
    };
    const handleOffline = () => {
      console.log("App: Browser offline event");
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <div style={{ padding: "40px", maxWidth: "800px", margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h1>Wispr Flow Clone</h1>
          <p style={{ color: "#666", marginBottom: "30px" }}>
            Voice-to-Text Desktop App powered by Deepgram
          </p>
        </div>

        {/* Network Status Indicator */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 16px",
            backgroundColor: isOnline ? "#f0fdf4" : "#fef2f2",
            border: `2px solid ${isOnline ? "#22c55e" : "#ef4444"}`,
            borderRadius: "8px",
            fontSize: "14px",
          }}
        >
          <div
            style={{
              width: "8px",
              height: "8px",
              backgroundColor: isOnline ? "#22c55e" : "#ef4444",
              borderRadius: "50%",
            }}
          />
          <span
            style={{
              color: isOnline ? "#15803d" : "#dc2626",
              fontWeight: "500",
            }}
          >
            {isOnline ? "Online" : "Offline"}
          </span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
        }}
      >
        <RecorderButton
          recording={recording || isReconnecting}
          onStart={start}
          onStop={stop}
        />

        {/* Status Messages */}
        {isReconnecting && (
          <div
            style={{
              color: "#f59e0b",
              fontWeight: "bold",
              padding: "12px 20px",
              backgroundColor: "#fffbeb",
              borderRadius: "8px",
              border: "2px solid #fbbf24",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "12px",
                backgroundColor: "#f59e0b",
                borderRadius: "50%",
                animation: "pulse 1.5s ease-in-out infinite",
              }}
            />
            <span>{statusMessage || "Reconnecting to network..."}</span>
          </div>
        )}

        {recording && !isReconnecting && (
          <div
            style={{
              color: "#22c55e",
              fontWeight: "bold",
              padding: "12px 20px",
              backgroundColor: "#f0fdf4",
              borderRadius: "8px",
              border: "2px solid #22c55e",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "12px",
                backgroundColor: "#ef4444",
                borderRadius: "50%",
                animation: "pulse 1.5s ease-in-out infinite",
              }}
            />
            <span>🎤 Recording... Transcription active</span>
          </div>
        )}

        {statusMessage && !isReconnecting && !recording && (
          <div
            style={{
              color: "#3b82f6",
              padding: "10px 16px",
              backgroundColor: "#eff6ff",
              borderRadius: "6px",
              fontSize: "14px",
            }}
          >
            {statusMessage}
          </div>
        )}

        {error && (
          <div
            style={{
              color: "#dc2626",
              padding: "12px 20px",
              backgroundColor: "#fef2f2",
              borderRadius: "8px",
              border: "2px solid #ef4444",
              width: "100%",
              maxWidth: "600px",
            }}
          >
            <div style={{ marginBottom: "8px" }}>
              <strong>⚠️ Error:</strong> {error}
            </div>

            {/* Show helpful tips for permission errors */}
            {error.toLowerCase().includes("permission") && (
              <div
                style={{
                  marginTop: "12px",
                  padding: "10px",
                  backgroundColor: "#fff",
                  borderRadius: "6px",
                  fontSize: "13px",
                  color: "#666",
                }}
              >
                <strong style={{ color: "#dc2626" }}>💡 How to fix:</strong>
                <ul style={{ margin: "8px 0 0 20px", lineHeight: "1.6" }}>
                  <li>
                    Click the lock icon (🔒) in your browser's address bar
                  </li>
                  <li>Find "Microphone" in the permissions list</li>
                  <li>Change it to "Allow"</li>
                  <li>Refresh the page and try again</li>
                </ul>
              </div>
            )}
          </div>
        )}

        <TranscriptView text={transcript} onClear={clear} />
      </div>

      {/* Add CSS for pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}

export default App;
