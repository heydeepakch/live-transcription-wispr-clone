interface RecorderButtonProps {
    recording: boolean;
    onStart: () => void;
    onStop: () => void;
  }
  
  export default function RecorderButton({
    recording,
    onStart,
    onStop,
  }: RecorderButtonProps) {
    return (
      <button
        onClick={recording ? onStop : onStart}
        style={{
          padding: "20px 40px",
          fontSize: "18px",
          backgroundColor: recording ? "#ef4444" : "#3b82f6",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "bold",
          transition: "all 0.2s",
        }}
      >
        {recording ? "⏹ Stop Recording" : "🎤 Start Recording"}
      </button>
    );
  }