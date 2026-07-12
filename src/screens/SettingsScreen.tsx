/**
 * SettingsScreen - App settings and car display status
 */

import React, {useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Linking,
} from 'react-native';
import {useBrowserStore} from '../store/browserStore';

export const SettingsScreen: React.FC = () => {
  const {isCarConnected, carPlatform} = useBrowserStore();
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [safetyMode, setSafetyMode] = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  const renderSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );

  const renderToggle = (
    label: string,
    description: string,
    value: boolean,
    onToggle: (val: boolean) => void,
  ) => (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{false: '#333', true: '#6C5CE7'}}
        thumbColor={value ? '#fff' : '#ccc'}
      />
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.version}>CarBrowser v1.0.0</Text>
      </View>

      {/* Car Display Status */}
      {renderSection('Car Display', (
        <>
          <View style={styles.carStatusRow}>
            <View style={[styles.statusDot, isCarConnected ? styles.statusConnected : styles.statusDisconnected]} />
            <View style={styles.carStatusInfo}>
              <Text style={styles.settingLabel}>
                {isCarConnected ? 'Connected' : 'Not Connected'}
              </Text>
              <Text style={styles.settingDescription}>
                {isCarConnected
                  ? `${carPlatform === 'android_auto' ? 'Android Auto' : 'Apple CarPlay'}`
                  : 'Connect your phone to a car display'}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.helpBtn} onPress={() => {
            Linking.openURL('https://support.google.com/androidauto/answer/6348019');
          }}>
            <Text style={styles.helpText}>How to connect →</Text>
          </TouchableOpacity>
        </>
      ))}

      {/* Voice & Audio */}
      {renderSection('Voice & Audio', (
        <>
          {renderToggle(
            'Voice Search',
            'Use voice commands to search and navigate',
            voiceEnabled,
            setVoiceEnabled,
          )}
          {renderToggle(
            'Read Aloud',
            'Read search results aloud on car display',
            ttsEnabled,
            setTtsEnabled,
          )}
        </>
      ))}

      {/* Safety */}
      {renderSection('Safety', (
        <>
          {renderToggle(
            'Driving Safety Mode',
            'Disable complex content while vehicle is in motion',
            safetyMode,
            setSafetyMode,
          )}
        </>
      ))}

      {/* Appearance */}
      {renderSection('Appearance', (
        <>
          {renderToggle(
            'Dark Mode',
            'Use dark theme (recommended for car displays)',
            darkMode,
            setDarkMode,
          )}
        </>
      ))}

      {/* About */}
      {renderSection('About', (
        <View style={styles.aboutContent}>
          <Text style={styles.aboutText}>
            CarBrowser is an experimental browser designed for use with Android Auto and Apple CarPlay.
          </Text>
          <Text style={styles.warningText}>
            ⚠️ Do not browse while driving. Use voice commands for safety.
          </Text>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a2e',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#e0e0e0',
  },
  version: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6C5CE7',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  sectionContent: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: '#e0e0e0',
    fontWeight: '500',
  },
  settingDescription: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  carStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  statusConnected: {
    backgroundColor: '#2ecc71',
  },
  statusDisconnected: {
    backgroundColor: '#e74c3c',
  },
  carStatusInfo: {
    flex: 1,
  },
  helpBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#2a2a4a',
  },
  helpText: {
    color: '#6C5CE7',
    fontSize: 14,
    fontWeight: '600',
  },
  aboutContent: {
    padding: 16,
  },
  aboutText: {
    color: '#888',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  warningText: {
    color: '#e67e22',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
});
