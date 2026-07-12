/**
 * BookmarksScreen - Manage saved bookmarks
 */

import React, {useEffect} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import {useBrowserStore, Bookmark} from '../store/browserStore';

interface BookmarksScreenProps {
  onNavigate: (url: string) => void;
}

export const BookmarksScreen: React.FC<BookmarksScreenProps> = ({onNavigate}) => {
  const {bookmarks, removeBookmark, loadBookmarks} = useBrowserStore();

  useEffect(() => {
    loadBookmarks();
  }, [loadBookmarks]);

  const handlePress = (bookmark: Bookmark) => {
    onNavigate(bookmark.url);
  };

  const handleLongPress = (bookmark: Bookmark) => {
    Alert.alert(
      'Delete Bookmark',
      `Remove "${bookmark.title}"?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => removeBookmark(bookmark.id),
        },
      ],
    );
  };

  const renderBookmark = ({item}: {item: Bookmark}) => {
    const domain = item.url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
    const initial = (item.title || domain).charAt(0).toUpperCase();

    return (
      <TouchableOpacity
        style={styles.bookmarkItem}
        onPress={() => handlePress(item)}
        onLongPress={() => handleLongPress(item)}
        activeOpacity={0.7}>
        <View style={styles.faviconContainer}>
          <Text style={styles.faviconText}>{initial}</Text>
        </View>
        <View style={styles.bookmarkInfo}>
          <Text style={styles.bookmarkTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.bookmarkUrl} numberOfLines={1}>
            {domain}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => handleLongPress(item)}>
          <Text style={styles.deleteIcon}>⋯</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Bookmarks</Text>
        <Text style={styles.headerCount}>{bookmarks.length} saved</Text>
      </View>

      {/* Bookmarks List */}
      {bookmarks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🔖</Text>
          <Text style={styles.emptyTitle}>No bookmarks yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap the bookmark icon while browsing to save pages
          </Text>
        </View>
      ) : (
        <FlatList
          data={bookmarks}
          renderItem={renderBookmark}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a2e',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e0e0e0',
  },
  headerCount: {
    fontSize: 14,
    color: '#6C5CE7',
    fontWeight: '600',
  },
  listContent: {
    paddingVertical: 8,
  },
  bookmarkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  faviconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#6C5CE7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  faviconText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  bookmarkInfo: {
    flex: 1,
  },
  bookmarkTitle: {
    fontSize: 16,
    color: '#e0e0e0',
    fontWeight: '500',
    marginBottom: 2,
  },
  bookmarkUrl: {
    fontSize: 13,
    color: '#888',
  },
  deleteBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteIcon: {
    color: '#888',
    fontSize: 20,
  },
  separator: {
    height: 1,
    backgroundColor: '#1a1a2e',
    marginLeft: 78,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#e0e0e0',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
  },
});
