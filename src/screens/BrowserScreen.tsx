/**
 * BrowserScreen - Main WebView-based browser screen (phone display)
 */

import React, {useRef, useCallback, useState} from 'react';
import {View, StyleSheet, StatusBar, Alert} from 'react-native';
import {WebView, WebViewNavigation} from 'react-native-webview';
import {useBrowserStore} from '../store/browserStore';
import {AddressBar} from '../components/AddressBar';
import {TabBar} from '../components/TabBar';
import {VoiceButton} from '../components/VoiceButton';
import {VoiceService} from '../services/VoiceService';
import {formatUrl} from '../services/SearchService';

export const BrowserScreen: React.FC = () => {
  const webViewRef = useRef<WebView>(null);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [partialVoiceText, setPartialVoiceText] = useState('');

  const {
    currentUrl,
    setCurrentUrl,
    setCanGoBack,
    setCanGoForward,
    setIsLoading,
    setPageTitle,
    addBookmark,
    pageTitle,
  } = useBrowserStore();

  const handleNavigationStateChange = useCallback(
    (navState: WebViewNavigation) => {
      setCurrentUrl(navState.url);
      setCanGoBack(navState.canGoBack);
      setCanGoForward(navState.canGoForward);
      setIsLoading(navState.loading || false);
      if (navState.title) {
        setPageTitle(navState.title);
      }
    },
    [setCurrentUrl, setCanGoBack, setCanGoForward, setIsLoading, setPageTitle],
  );

  const handleUrlSubmit = useCallback(
    (url: string) => {
      const formattedUrl = formatUrl(url);
      setCurrentUrl(formattedUrl);
    },
    [setCurrentUrl],
  );

  const handleVoicePress = useCallback(async () => {
    if (isVoiceActive) {
      await VoiceService.stopListening();
      setIsVoiceActive(false);
      setPartialVoiceText('');
      return;
    }

    try {
      const available = await VoiceService.isAvailable();
      if (!available) {
        Alert.alert('Voice Unavailable', 'Voice recognition is not available on this device.');
        return;
      }

      VoiceService.onResult((text: string) => {
        setIsVoiceActive(false);
        setPartialVoiceText('');
        const url = formatUrl(text);
        setCurrentUrl(url);
      });

      VoiceService.onPartial((text: string) => {
        setPartialVoiceText(text);
      });

      VoiceService.onError((_error: string) => {
        setIsVoiceActive(false);
        setPartialVoiceText('');
      });

      await VoiceService.startListening();
      setIsVoiceActive(true);
    } catch (error) {
      console.error('Voice error:', error);
      setIsVoiceActive(false);
    }
  }, [isVoiceActive, setCurrentUrl]);

  const handleBookmark = useCallback(() => {
    addBookmark({
      title: pageTitle || currentUrl,
      url: currentUrl,
    });
    Alert.alert('Bookmarked', `"${pageTitle || currentUrl}" has been saved.`);
  }, [addBookmark, pageTitle, currentUrl]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0f23" />

      {/* Tab Bar */}
      <TabBar />

      {/* Address Bar */}
      <AddressBar
        onSubmit={handleUrlSubmit}
        onVoicePress={handleVoicePress}
        onGoBack={() => webViewRef.current?.goBack()}
        onGoForward={() => webViewRef.current?.goForward()}
      />

      {/* WebView */}
      <View style={styles.webViewContainer}>
        <WebView
          ref={webViewRef}
          source={{uri: currentUrl}}
          style={styles.webView}
          onNavigationStateChange={handleNavigationStateChange}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          javaScriptEnabled
          domStorageEnabled
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          startInLoadingState
          allowsFullscreenVideo
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          userAgent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
          renderLoading={() => <View style={styles.loadingOverlay} />}
        />
      </View>

      {/* Floating Voice Button */}
      <VoiceButton
        isListening={isVoiceActive}
        onPress={handleVoicePress}
        partialText={partialVoiceText}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  webViewContainer: {
    flex: 1,
  },
  webView: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1a1a2e',
  },
});
