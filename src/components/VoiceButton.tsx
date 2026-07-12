/**
 * VoiceButton - Floating voice input button with animation
 */

import React, {useEffect, useRef} from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  View,
} from 'react-native';

interface VoiceButtonProps {
  isListening: boolean;
  onPress: () => void;
  partialText?: string;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  isListening,
  onPress,
  partialText,
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isListening) {
      // Pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      ).start();

      // Glow animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      pulseAnim.setValue(1);
      glowAnim.setValue(0);
    }
  }, [isListening, pulseAnim, glowAnim]);

  return (
    <View style={styles.container}>
      {/* Partial text display */}
      {isListening && partialText && (
        <View style={styles.partialContainer}>
          <Text style={styles.partialText}>{partialText}</Text>
        </View>
      )}

      {/* Glow ring */}
      {isListening && (
        <Animated.View
          style={[
            styles.glowRing,
            {
              opacity: glowAnim,
              transform: [{scale: Animated.add(pulseAnim, new Animated.Value(0.3))}],
            },
          ]}
        />
      )}

      {/* Main button */}
      <Animated.View style={{transform: [{scale: pulseAnim}]}}>
        <TouchableOpacity
          style={[styles.button, isListening && styles.buttonActive]}
          onPress={onPress}
          activeOpacity={0.7}>
          <Text style={styles.icon}>{isListening ? '⏹' : '🎤'}</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Status text */}
      {isListening && (
        <Text style={styles.statusText}>Listening...</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    alignItems: 'center',
  },
  partialContainer: {
    backgroundColor: 'rgba(26, 26, 46, 0.95)',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginBottom: 16,
    maxWidth: 300,
    borderWidth: 1,
    borderColor: '#6C5CE7',
  },
  partialText: {
    color: '#e0e0e0',
    fontSize: 16,
    textAlign: 'center',
  },
  glowRing: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(108, 92, 231, 0.2)',
    bottom: -4,
  },
  button: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#6C5CE7',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#6C5CE7',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  buttonActive: {
    backgroundColor: '#e74c3c',
    shadowColor: '#e74c3c',
  },
  icon: {
    fontSize: 28,
  },
  statusText: {
    color: '#6C5CE7',
    fontSize: 12,
    marginTop: 8,
    fontWeight: '600',
  },
});
