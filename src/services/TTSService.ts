/**
 * TTSService - Text-to-speech for reading search results aloud
 * Uses react-native-tts
 */

import Tts from 'react-native-tts';

class TTSServiceClass {
  private isInitialized = false;
  private isSpeaking = false;

  constructor() {
    this.init();
  }

  private async init() {
    try {
      await Tts.setDefaultLanguage('en-US');
      await Tts.setDefaultRate(0.5);
      await Tts.setDefaultPitch(1.0);

      Tts.addEventListener('tts-start', () => {
        this.isSpeaking = true;
      });

      Tts.addEventListener('tts-finish', () => {
        this.isSpeaking = false;
      });

      Tts.addEventListener('tts-cancel', () => {
        this.isSpeaking = false;
      });

      this.isInitialized = true;
    } catch (error) {
      console.error('TTS initialization error:', error);
    }
  }

  /**
   * Speak text aloud
   */
  async speak(text: string): Promise<void> {
    if (!this.isInitialized) {
      await this.init();
    }

    try {
      // Stop any current speech first
      if (this.isSpeaking) {
        await this.stop();
      }
      Tts.speak(text);
    } catch (error) {
      console.error('TTS speak error:', error);
    }
  }

  /**
   * Read a search result aloud (title + snippet)
   */
  async readSearchResult(title: string, snippet: string): Promise<void> {
    const text = `${title}. ${snippet}`;
    await this.speak(text);
  }

  /**
   * Read multiple search results
   */
  async readResults(results: {title: string; snippet: string}[]): Promise<void> {
    const summaries = results
      .slice(0, 3)
      .map((r, i) => `Result ${i + 1}: ${r.title}. ${r.snippet}`)
      .join('. Next result. ');

    const intro = `Found ${results.length} results. ${summaries}`;
    await this.speak(intro);
  }

  /**
   * Stop speaking
   */
  async stop(): Promise<void> {
    try {
      Tts.stop();
      this.isSpeaking = false;
    } catch (error) {
      console.error('TTS stop error:', error);
    }
  }

  /**
   * Check if TTS is currently speaking
   */
  getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  /**
   * Set speech rate (0.0 - 1.0)
   */
  async setRate(rate: number): Promise<void> {
    try {
      await Tts.setDefaultRate(rate);
    } catch (error) {
      console.error('TTS setRate error:', error);
    }
  }
}

export const TTSService = new TTSServiceClass();
