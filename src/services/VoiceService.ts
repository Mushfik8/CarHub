/**
 * VoiceService - Speech-to-text wrapper for voice search
 * Uses @react-native-voice/voice
 */

import Voice, {
  SpeechResultsEvent,
  SpeechErrorEvent,
  SpeechStartEvent,
  SpeechEndEvent,
} from '@react-native-voice/voice';

type VoiceCallback = (text: string) => void;
type ErrorCallback = (error: string) => void;

class VoiceServiceClass {
  private onResultCallback: VoiceCallback | null = null;
  private onPartialCallback: VoiceCallback | null = null;
  private onErrorCallback: ErrorCallback | null = null;
  private onStartCallback: (() => void) | null = null;
  private onEndCallback: (() => void) | null = null;
  private isListening = false;

  constructor() {
    this.setupListeners();
  }

  private setupListeners() {
    Voice.onSpeechStart = (_e: SpeechStartEvent) => {
      this.isListening = true;
      this.onStartCallback?.();
    };

    Voice.onSpeechEnd = (_e: SpeechEndEvent) => {
      this.isListening = false;
      this.onEndCallback?.();
    };

    Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      if (e.value && e.value.length > 0) {
        this.onResultCallback?.(e.value[0]);
      }
    };

    Voice.onSpeechPartialResults = (e: SpeechResultsEvent) => {
      if (e.value && e.value.length > 0) {
        this.onPartialCallback?.(e.value[0]);
      }
    };

    Voice.onSpeechError = (e: SpeechErrorEvent) => {
      this.isListening = false;
      this.onErrorCallback?.(e.error?.message || 'Voice recognition error');
    };
  }

  /**
   * Start listening for voice input
   */
  async startListening(locale: string = 'en-US'): Promise<void> {
    try {
      await Voice.start(locale);
    } catch (error) {
      console.error('Failed to start voice recognition:', error);
      throw error;
    }
  }

  /**
   * Stop listening
   */
  async stopListening(): Promise<void> {
    try {
      await Voice.stop();
      this.isListening = false;
    } catch (error) {
      console.error('Failed to stop voice recognition:', error);
    }
  }

  /**
   * Cancel voice recognition
   */
  async cancel(): Promise<void> {
    try {
      await Voice.cancel();
      this.isListening = false;
    } catch (error) {
      console.error('Failed to cancel voice recognition:', error);
    }
  }

  /**
   * Check if voice recognition is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      const available = await Voice.isAvailable();
      return !!available;
    } catch {
      return false;
    }
  }

  /**
   * Set callback for final speech results
   */
  onResult(callback: VoiceCallback): void {
    this.onResultCallback = callback;
  }

  /**
   * Set callback for partial (live) speech results
   */
  onPartial(callback: VoiceCallback): void {
    this.onPartialCallback = callback;
  }

  /**
   * Set callback for errors
   */
  onError(callback: ErrorCallback): void {
    this.onErrorCallback = callback;
  }

  /**
   * Set callback for speech start
   */
  onStart(callback: () => void): void {
    this.onStartCallback = callback;
  }

  /**
   * Set callback for speech end
   */
  onEnd(callback: () => void): void {
    this.onEndCallback = callback;
  }

  /**
   * Get current listening state
   */
  getIsListening(): boolean {
    return this.isListening;
  }

  /**
   * Cleanup - call when component unmounts
   */
  async destroy(): Promise<void> {
    try {
      await Voice.destroy();
    } catch (error) {
      console.error('Failed to destroy voice service:', error);
    }
  }
}

export const VoiceService = new VoiceServiceClass();
