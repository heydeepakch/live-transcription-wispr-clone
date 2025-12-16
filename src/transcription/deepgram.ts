import { invoke } from '@tauri-apps/api/core';

let socket: WebSocket | null = null;

export async function connectDeepgram(
  onTranscript: (text: string) => void,
  onError?: (error: Error) => void
): Promise<void> {
  try {
    const apiKey = await invoke<string>('get_deepgram_key');
    
    if (!apiKey) {
      throw new Error('Deepgram API key not found');
    }

    const url = 'wss://api.deepgram.com/v1/listen?model=nova-2&language=en&smart_format=true&encoding=linear16&sample_rate=16000&channels=1';
    
    socket = new WebSocket(url, ['token', apiKey]);

    socket.onopen = () => {
      console.log('Deepgram connection established');
    };

    socket.onmessage = (message) => {
      try {
        const data = JSON.parse(message.data);
        const transcript = data.channel?.alternatives?.[0]?.transcript;
        
        if (transcript && transcript.trim() !== '') {
          onTranscript(transcript);
        }
      } catch (error) {
        console.error('Error parsing transcript:', error);
      }
    };

    socket.onerror = (error) => {
      console.error('Deepgram WebSocket error:', error);
      if (onError) {
        onError(new Error('WebSocket connection failed'));
      }
    };

    socket.onclose = () => {
      console.log('Deepgram connection closed');
    };

  } catch (error) {
    console.error('Failed to connect to Deepgram:', error);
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
  if (socket) {
    socket.close();
    socket = null;
  }
}