import { useRecorder } from "./hooks/useRecorder";
import RecorderButton from "./ui/RecorderButton";
import TranscriptView from "./ui/TranscriptView";
import "./App.css";

function App() {
  const { recording, transcript, error, start, stop, clear } = useRecorder();

  return (
    <div style={{ padding: "40px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>🎙️ Wispr Flow Clone</h1>
      <p style={{ color: "#666", marginBottom: "30px" }}>
        Voice-to-Text Desktop App powered by Deepgram
      </p>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px" }}>
        <RecorderButton recording={recording} onStart={start} onStop={stop} />
        
        {recording && (
          <div style={{ color: "#ef4444", fontWeight: "bold" }}>
            🔴 Recording...
          </div>
        )}

        {error && (
          <div style={{ color: "#ef4444", padding: "10px", backgroundColor: "#fee", borderRadius: "5px" }}>
            ⚠️ Error: {error}
          </div>
        )}

        <TranscriptView text={transcript} onClear={clear} />
      </div>
    </div>
  );
}

export default App;