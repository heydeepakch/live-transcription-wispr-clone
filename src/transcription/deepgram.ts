import { invoke } from "@tauri-apps/api/core";

let socket: WebSocket | null = null;
let connectionTimeout: number | null = null;
let heartbeatInterval: number | null = null;
let lastMessageTime: number = 0;
let isIntentionalDisconnect: boolean = false;

export async function connectDeepgram(
  onTranscript: (text: string) => void,
  onError?: (error: Error) => void,
  onConnected?: () => void
): Promise<void> {
  // Clean up any existing connection
  if (socket) {
    socket.close(1000, "Reconnecting");
    socket = null;
  }

  if (connectionTimeout) {
    clearTimeout(connectionTimeout);
    connectionTimeout = null;
  }

  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }

  // Reset the intentional disconnect flag for new connections
  isIntentionalDisconnect = false;

  try {
    const apiKey = await invoke<string>("get_deepgram_key");

    if (!apiKey) {
      throw new Error("Deepgram API key not found");
    }

    const url =
      "wss://api.deepgram.com/v1/listen?model=nova-2&language=en&smart_format=true&encoding=linear16&sample_rate=16000&channels=1";

    socket = new WebSocket(url, ["token", apiKey]);

    // Set a connection timeout - if we don't connect in 10 seconds, something's wrong
    connectionTimeout = setTimeout(() => {
      if (socket && socket.readyState !== WebSocket.OPEN) {
        console.error("Connection timeout - Deepgram not responding");
        socket.close();
        if (onError) {
          onError(new Error("Deepgram API connection timeout"));
        }
      }
    }, 10000);

    socket.onopen = () => {
      console.log("✅ Deepgram connection established");
      if (connectionTimeout) {
        clearTimeout(connectionTimeout);
        connectionTimeout = null;
      }

      lastMessageTime = Date.now();

      // Set up heartbeat to detect stale connections
      // Check every 5 seconds if we've received anything in the last 30 seconds
      heartbeatInterval = window.setInterval(() => {
        const timeSinceLastMessage = Date.now() - lastMessageTime;

        // If no message in 30 seconds and we're supposed to be connected, something's wrong
        if (
          timeSinceLastMessage > 30000 &&
          socket?.readyState === WebSocket.OPEN
        ) {
          console.warn("⚠️ No data received in 30s, connection may be stale");
          // Send a keepalive message (empty JSON)
          try {
            if (socket?.readyState === WebSocket.OPEN) {
              socket.send(JSON.stringify({ type: "KeepAlive" }));
              console.log("📤 Sent KeepAlive message");
            }
          } catch (err) {
            console.error("Failed to send keepalive:", err);
            if (onError) {
              onError(new Error("Connection appears dead"));
            }
          }
        }
      }, 5000);

      if (onConnected) {
        onConnected();
      }
    };

    socket.onmessage = (message) => {
      // Update last message time whenever we receive anything
      lastMessageTime = Date.now();

      try {
        const data = JSON.parse(message.data);
        const transcript = data.channel?.alternatives?.[0]?.transcript;

        if (transcript && transcript.trim() !== "") {
          onTranscript(transcript);
        }
      } catch (error) {
        console.error("Error parsing transcript:", error);
      }
    };

    socket.onerror = (error) => {
      console.error("❌ Deepgram WebSocket error:", error);
      if (connectionTimeout) {
        clearTimeout(connectionTimeout);
        connectionTimeout = null;
      }
      if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null;
      }

      // Don't trigger error callback if this was an intentional disconnect
      if (isIntentionalDisconnect) {
        console.log("👍 Error event during intentional disconnect, ignoring");
        return;
      }

      if (onError) {
        onError(new Error("Network connection failed"));
      }
    };

    socket.onclose = (event) => {
      console.log("🔌 Deepgram connection closed", event.code, event.reason);
      if (connectionTimeout) {
        clearTimeout(connectionTimeout);
        connectionTimeout = null;
      }
      if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null;
      }

      // Don't trigger error callback if this was an intentional disconnect
      if (isIntentionalDisconnect) {
        console.log("👍 Connection closed intentionally");
        return;
      }

      // 1000 is normal closure (we called disconnect)
      // 1005 means no status code was provided (also normal in many cases)
      // 1006 is abnormal closure (network drop, no close frame)
      // Other codes indicate various error conditions
      if (event.code !== 1000 && event.code !== 1005 && onError) {
        const errorMsg =
          event.code === 1006
            ? "Network connection lost"
            : `Connection closed (code: ${event.code})`;
        onError(new Error(errorMsg));
      }
    };
  } catch (error) {
    console.error("Failed to connect to Deepgram:", error);
    if (connectionTimeout) {
      clearTimeout(connectionTimeout);
      connectionTimeout = null;
    }
    if (heartbeatInterval) {
      clearInterval(heartbeatInterval);
      heartbeatInterval = null;
    }
    if (onError) {
      onError(error as Error);
    }
    throw error;
  }
}

export function sendAudio(data: Int16Array): void {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(data.buffer);
  }
}

export function disconnectDeepgram(): void {
  // Mark this as an intentional disconnect
  isIntentionalDisconnect = true;

  if (connectionTimeout) {
    clearTimeout(connectionTimeout);
    connectionTimeout = null;
  }
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
  if (socket) {
    // Close with code 1000 (normal closure)
    socket.close(1000, "User stopped recording");
    socket = null;
  }
}

export function getConnectionState(): number {
  return socket?.readyState ?? WebSocket.CLOSED;
}
