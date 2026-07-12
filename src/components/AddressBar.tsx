/**
 * AddressBar - URL input / search bar component
 */

import React, {useState, useRef} from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Text,
} from 'react-native';
import {useBrowserStore} from '../store/browserStore';
import {formatUrl} from '../services/SearchService';

interface AddressBarProps {
  onSubmit: (url: string) => void;
  onVoicePress: () => void;
}

export const AddressBar: React.FC<AddressBarProps> = ({onSubmit, onVoicePress}) => {
  const {currentUrl, isLoading, canGoBack, canGoForward} = useBrowserStore();
  const [inputText, setInputText] = useState(currentUrl);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const handleSubmit = () => {
    const url = formatUrl(inputText.trim());
    onSubmit(url);
    inputRef.current?.blur();
  };

  const handleFocus = () => {
    setIsFocused(true);
    setInputText(currentUrl);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  // Extract display URL (remove protocol for cleaner display)
  const displayUrl = isFocused
    ? inputText
    : currentUrl.replace(/^https?:\/\/(www\.)?/, '');

  return (
    <View style={styles.container}>
      {/* Navigation buttons */}
      <View style={styles.navButtons}>
        <TouchableOpacity
          style={[styles.navBtn, !canGoBack && styles.navBtnDisabled]}
          disabled={!canGoBack}
          onPress={() => useBrowserStore.getState().setCanGoBack(false)}>
          <Text style={[styles.navIcon, !canGoBack && styles.navIconDisabled]}>◀</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navBtn, !canGoForward && styles.navBtnDisabled]}
          disabled={!canGoForward}
          onPress={() => useBrowserStore.getState().setCanGoForward(false)}>
          <Text style={[styles.navIcon, !canGoForward && styles.navIconDisabled]}>▶</Text>
        </TouchableOpacity>
      </View>

      {/* URL Input */}
      <View style={[styles.inputContainer, isFocused && styles.inputFocused]}>
        {isLoading && (
          <ActivityIndicator size="small" color="#6C5CE7" style={styles.loader} />
        )}
        {!isLoading && (
          <Text style={styles.lockIcon}>🔒</Text>
        )}
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={displayUrl}
          onChangeText={setInputText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onSubmitEditing={handleSubmit}
          placeholder="Search or enter URL"
          placeholderTextColor="#888"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="go"
          selectTextOnFocus
        />
        {isFocused && inputText.length > 0 && (
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={() => setInputText('')}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Voice button */}
      <TouchableOpacity style={styles.voiceBtn} onPress={onVoicePress}>
        <Text style={styles.voiceIcon}>🎤</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: '#1a1a2e',
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  navButtons: {
    flexDirection: 'row',
    marginRight: 6,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 2,
  },
  navBtnDisabled: {
    opacity: 0.3,
  },
  navIcon: {
    fontSize: 14,
    color: '#e0e0e0',
  },
  navIconDisabled: {
    color: '#555',
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16213e',
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 38,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  inputFocused: {
    borderColor: '#6C5CE7',
    backgroundColor: '#1a1a3e',
  },
  loader: {
    marginRight: 6,
  },
  lockIcon: {
    fontSize: 12,
    marginRight: 6,
  },
  input: {
    flex: 1,
    color: '#e0e0e0',
    fontSize: 14,
    paddingVertical: 0,
  },
  clearBtn: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#444',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  clearIcon: {
    color: '#ccc',
    fontSize: 10,
  },
  voiceBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#6C5CE7',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
    elevation: 3,
    shadowColor: '#6C5CE7',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  voiceIcon: {
    fontSize: 18,
  },
});
