interface TranscriptViewProps {
    text: string;
    onClear: () => void;
  }
  
  export default function TranscriptView({ text, onClear }: TranscriptViewProps) {
    const copyToClipboard = () => {
      navigator.clipboard.writeText(text);
      alert("Copied to clipboard!");
    };
  
    return (
      <div style={{ marginTop: "20px", width: "100%" }}>
        <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
          <button onClick={copyToClipboard} disabled={!text}>
            📋 Copy
          </button>
          <button onClick={onClear} disabled={!text}>
            🗑️ Clear
          </button>
        </div>
        <textarea
          value={text}
          readOnly
          placeholder="Your transcription will appear here..."
          style={{
            width: "100%",
            minHeight: "200px",
            padding: "15px",
            fontSize: "16px",
            borderRadius: "8px",
            border: "2px solid #e5e7eb",
            resize: "vertical",
          }}
        />
      </div>
    );
  }