/**
 * TabBar - Browser tab management component
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {useBrowserStore} from '../store/browserStore';

export const TabBar: React.FC = () => {
  const {tabs, addTab, removeTab, setActiveTab} = useBrowserStore();

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, tab.isActive && styles.activeTab]}
            onPress={() => setActiveTab(tab.id)}>
            <Text
              style={[styles.tabTitle, tab.isActive && styles.activeTabTitle]}
              numberOfLines={1}>
              {tab.title || 'New Tab'}
            </Text>
            {tabs.length > 1 && (
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={e => {
                  e.stopPropagation();
                  removeTab(tab.id);
                }}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.addBtn} onPress={() => addTab()}>
        <Text style={styles.addIcon}>＋</Text>
      </TouchableOpacity>

      <View style={styles.tabCount}>
        <Text style={styles.tabCountText}>{tabs.length}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f0f23',
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a2e',
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 2,
    maxWidth: 160,
    minWidth: 80,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeTab: {
    backgroundColor: '#2a2a4a',
    borderColor: '#6C5CE7',
  },
  tabTitle: {
    flex: 1,
    color: '#888',
    fontSize: 12,
  },
  activeTabTitle: {
    color: '#e0e0e0',
  },
  closeBtn: {
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  closeIcon: {
    color: '#666',
    fontSize: 10,
  },
  addBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    marginLeft: 4,
  },
  addIcon: {
    color: '#6C5CE7',
    fontSize: 18,
    fontWeight: 'bold',
  },
  tabCount: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#888',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  tabCountText: {
    color: '#888',
    fontSize: 11,
    fontWeight: 'bold',
  },
});
