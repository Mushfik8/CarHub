/**
 * CarDisplayBridge - Unified JavaScript interface for Android Auto and CarPlay
 * Bridges React Native state with native car display modules
 */

import {NativeModules, NativeEventEmitter, Platform} from 'react-native';
import {SearchResult, Bookmark} from '../store/browserStore';

const {AutoBridgeModule, CarPlayBridge} = NativeModules;

type CarSearchCallback = (query: string) => void;
type CarBookmarkTapCallback = (bookmarkId: string) => void;
type CarResultTapCallback = (url: string) => void;

class CarDisplayBridgeClass {
  private eventEmitter: NativeEventEmitter | null = null;
  private searchCallback: CarSearchCallback | null = null;
  private bookmarkTapCallback: CarBookmarkTapCallback | null = null;
  private resultTapCallback: CarResultTapCallback | null = null;
  private connectionCallback: ((connected: boolean, platform: 'android_auto' | 'carplay') => void) | null = null;

  constructor() {
    this.setupBridge();
  }

  private setupBridge() {
    try {
      if (Platform.OS === 'android' && AutoBridgeModule) {
        this.eventEmitter = new NativeEventEmitter(AutoBridgeModule);
        this.setupAndroidListeners();
      } else if (Platform.OS === 'ios' && CarPlayBridge) {
        this.eventEmitter = new NativeEventEmitter(CarPlayBridge);
        this.setupIOSListeners();
      }
    } catch (error) {
      console.log('Car display bridge not available:', error);
    }
  }

  private setupAndroidListeners() {
    if (!this.eventEmitter) {return;}

    this.eventEmitter.addListener('onCarSearchQuery', (event: {query: string}) => {
      this.searchCallback?.(event.query);
    });

    this.eventEmitter.addListener('onCarBookmarkTap', (event: {bookmarkId: string}) => {
      this.bookmarkTapCallback?.(event.bookmarkId);
    });

    this.eventEmitter.addListener('onCarResultTap', (event: {url: string}) => {
      this.resultTapCallback?.(event.url);
    });

    this.eventEmitter.addListener('onCarDisplayConnected', (event: {connected: boolean}) => {
      this.connectionCallback?.(event.connected, 'android_auto');
    });
  }

  private setupIOSListeners() {
    if (!this.eventEmitter) {return;}

    this.eventEmitter.addListener('onCarPlaySearch', (event: {query: string}) => {
      this.searchCallback?.(event.query);
    });

    this.eventEmitter.addListener('onCarPlayBookmarkTap', (event: {bookmarkId: string}) => {
      this.bookmarkTapCallback?.(event.bookmarkId);
    });

    this.eventEmitter.addListener('onCarPlayResultTap', (event: {url: string}) => {
      this.resultTapCallback?.(event.url);
    });

    this.eventEmitter.addListener('onCarDisplayConnected', (event: {connected: boolean}) => {
      this.connectionCallback?.(event.connected, 'carplay');
    });
  }

  /**
   * Send search results to car display
   */
  async sendSearchResults(results: SearchResult[]): Promise<void> {
    try {
      if (Platform.OS === 'android' && AutoBridgeModule) {
        await AutoBridgeModule.updateSearchResults(JSON.stringify(results));
      } else if (Platform.OS === 'ios' && CarPlayBridge) {
        await CarPlayBridge.updateSearchResults(JSON.stringify(results));
      }
    } catch (error) {
      console.log('Failed to send search results to car:', error);
    }
  }

  /**
   * Send bookmarks to car display
   */
  async sendBookmarks(bookmarks: Bookmark[]): Promise<void> {
    try {
      const simplified = bookmarks.map(b => ({
        id: b.id,
        title: b.title,
        url: b.url,
      }));

      if (Platform.OS === 'android' && AutoBridgeModule) {
        await AutoBridgeModule.updateBookmarks(JSON.stringify(simplified));
      } else if (Platform.OS === 'ios' && CarPlayBridge) {
        await CarPlayBridge.updateBookmarks(JSON.stringify(simplified));
      }
    } catch (error) {
      console.log('Failed to send bookmarks to car:', error);
    }
  }

  /**
   * Register callback for search queries from car display
   */
  onCarSearchQuery(callback: CarSearchCallback): void {
    this.searchCallback = callback;
  }

  /**
   * Register callback for bookmark taps from car display
   */
  onCarBookmarkTap(callback: CarBookmarkTapCallback): void {
    this.bookmarkTapCallback = callback;
  }

  /**
   * Register callback for result taps from car display
   */
  onCarResultTap(callback: CarResultTapCallback): void {
    this.resultTapCallback = callback;
  }

  /**
   * Register callback for connection state changes
   */
  onConnectionChange(callback: (connected: boolean, platform: 'android_auto' | 'carplay') => void): void {
    this.connectionCallback = callback;
  }

  /**
   * Check if car display is connected
   */
  async isConnected(): Promise<boolean> {
    try {
      if (Platform.OS === 'android' && AutoBridgeModule) {
        return await AutoBridgeModule.isConnected();
      } else if (Platform.OS === 'ios' && CarPlayBridge) {
        return await CarPlayBridge.isConnected();
      }
    } catch {
      // Not connected
    }
    return false;
  }

  /**
   * Cleanup listeners
   */
  destroy(): void {
    this.eventEmitter?.removeAllListeners('onCarSearchQuery');
    this.eventEmitter?.removeAllListeners('onCarBookmarkTap');
    this.eventEmitter?.removeAllListeners('onCarResultTap');
    this.eventEmitter?.removeAllListeners('onCarPlaySearch');
    this.eventEmitter?.removeAllListeners('onCarPlayBookmarkTap');
    this.eventEmitter?.removeAllListeners('onCarPlayResultTap');
  }
}

export const CarDisplayBridge = new CarDisplayBridgeClass();
