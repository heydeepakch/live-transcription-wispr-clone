import { useRef, useEffect, useState } from "react";

interface TranscriptViewProps {
  text: string;
  onClear: () => void;
}

export default function TranscriptView({ text, onClear }: TranscriptViewProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState(false);

  // Auto-scroll to bottom when new text is added
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }
  }, [text]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
      alert("Failed to copy to clipboard");
    }
  };

  return (
    <div style={{ marginTop: "20px", width: "100%" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "10px",
        }}
      >
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={copyToClipboard}
            disabled={!text}
            style={{
              padding: "8px 16px",
              borderRadius: "6px",
              border: "2px solid #3b82f6",
              backgroundColor: copied ? "#22c55e" : "#3b82f6",
              color: "white",
              fontWeight: "500",
              cursor: text ? "pointer" : "not-allowed",
              opacity: text ? 1 : 0.5,
              transition: "all 0.2s ease",
            }}
          >
            {copied ? "✓ Copied!" : "📋 Copy"}
          </button>
          <button
            onClick={onClear}
            disabled={!text}
            style={{
              padding: "8px 16px",
              borderRadius: "6px",
              border: "2px solid #ef4444",
              backgroundColor: "white",
              color: "#ef4444",
              fontWeight: "500",
              cursor: text ? "pointer" : "not-allowed",
              opacity: text ? 1 : 0.5,
              transition: "all 0.2s ease",
            }}
          >
            🗑️ Clear
          </button>
        </div>

        {text && (
          <div
            style={{
              fontSize: "12px",
              color: "#6b7280",
              fontWeight: "500",
            }}
          >
            {text.split(/\s+/).filter(Boolean).length} words
          </div>
        )}
      </div>
      <textarea
        ref={textareaRef}
        value={text}
        readOnly
        placeholder="Your transcription will appear here..."
        style={{
          width: "100%",
          minHeight: "200px",
          maxHeight: "400px",
          padding: "15px",
          fontSize: "16px",
          borderRadius: "8px",
          border: "2px solid #e5e7eb",
          resize: "vertical",
          fontFamily: "inherit",
          lineHeight: "1.6",
          backgroundColor: text ? "#ffffff" : "#f9fafb",
          color: "#1f2937",
          transition: "border-color 0.2s ease",
          outline: "none",
        }}
        onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
        onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
      />
    </div>
  );
}
