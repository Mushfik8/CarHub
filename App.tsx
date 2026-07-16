/**
 * CarBrowser - Main App Entry Point
 * A browser for Android Auto and Apple CarPlay
 */

import React, {useEffect, useCallback} from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {View, Text, StyleSheet} from 'react-native';

import {BrowserScreen} from './src/screens/BrowserScreen';
import {BookmarksScreen} from './src/screens/BookmarksScreen';
import {SettingsScreen} from './src/screens/SettingsScreen';
import {useBrowserStore} from './src/store/browserStore';
import {CarDisplayBridge} from './src/services/CarDisplayBridge';
import {performSearch} from './src/services/SearchService';
import {TTSService} from './src/services/TTSService';

const Tab = createBottomTabNavigator();

// Tab icon component
const TabIcon = ({icon, focused}: {icon: string; focused: boolean}) => (
  <View style={[styles.tabIconContainer, focused && styles.tabIconFocused]}>
    <Text style={styles.tabIcon}>{icon}</Text>
  </View>
);

function App(): React.JSX.Element {
  const {loadBookmarks, setCurrentUrl, setSearchResults, bookmarks, setCarConnected} = useBrowserStore();

  // Initialize app
  useEffect(() => {
    loadBookmarks();

    // Check initial connection state
    CarDisplayBridge.isConnected().then(connected => {
      setCarConnected(connected, 'android_auto'); // We default to android_auto on Android
    });

    // Listen for connection state changes
    CarDisplayBridge.onConnectionChange((connected, platform) => {
      setCarConnected(connected, platform);
    });

    // Set up car display bridge callbacks
    CarDisplayBridge.onCarSearchQuery(async (query: string) => {
      // Perform search and send results to car + read aloud
      const results = await performSearch(query);
      setSearchResults(results);
      CarDisplayBridge.sendSearchResults(results);

      // Read first results aloud via TTS
      if (results.length > 0) {
        TTSService.readResults(results);
      }
    });

    CarDisplayBridge.onCarResultTap((url: string) => {
      setCurrentUrl(url);
    });

    return () => {
      CarDisplayBridge.destroy();
    };
  }, [loadBookmarks, setCurrentUrl, setSearchResults]);

  // Sync bookmarks to car display whenever they change
  useEffect(() => {
    CarDisplayBridge.sendBookmarks(bookmarks);
  }, [bookmarks]);

  const handleBookmarkNavigate = useCallback(
    (url: string) => {
      setCurrentUrl(url);
      // TODO: Switch to browser tab
    },
    [setCurrentUrl],
  );

  return (
    <SafeAreaProvider>
      <NavigationContainer
        theme={{
          dark: true,
          colors: {
            primary: '#6C5CE7',
            background: '#0f0f23',
            card: '#0f0f23',
            text: '#e0e0e0',
            border: '#1a1a2e',
            notification: '#6C5CE7',
          },
          fonts: {
            regular: {
              fontFamily: 'System',
              fontWeight: '400',
            },
            medium: {
              fontFamily: 'System',
              fontWeight: '500',
            },
            bold: {
              fontFamily: 'System',
              fontWeight: '700',
            },
            heavy: {
              fontFamily: 'System',
              fontWeight: '900',
            },
          },
        }}>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: styles.tabBar,
            tabBarActiveTintColor: '#6C5CE7',
            tabBarInactiveTintColor: '#666',
            tabBarLabelStyle: styles.tabBarLabel,
          }}>
          <Tab.Screen
            name="Browser"
            component={BrowserScreen}
            options={{
              tabBarIcon: ({focused}) => <TabIcon icon="🌐" focused={focused} />,
            }}
          />
          <Tab.Screen
            name="Bookmarks"
            options={{
              tabBarIcon: ({focused}) => <TabIcon icon="🔖" focused={focused} />,
            }}>
            {() => <BookmarksScreen onNavigate={handleBookmarkNavigate} />}
          </Tab.Screen>
          <Tab.Screen
            name="Settings"
            component={SettingsScreen}
            options={{
              tabBarIcon: ({focused}) => <TabIcon icon="⚙️" focused={focused} />,
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#0f0f23',
    borderTopColor: '#1a1a2e',
    borderTopWidth: 1,
    paddingTop: 4,
    paddingBottom: 8,
    height: 60,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  tabIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabIconFocused: {
    backgroundColor: 'rgba(108, 92, 231, 0.15)',
  },
  tabIcon: {
    fontSize: 20,
  },
});

export default App;
