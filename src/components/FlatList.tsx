import React from 'react';
import {
  FlatList,
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';


interface GenericFlatListProps<T> {
  data: T[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  renderItem: (item: T) => React.ReactElement;
  keyExtractor: (item: T) => string;
  emptyMessage?: string;
}

const GenericFlatList = <T,>({
  data,
  isLoading,
  error,
  onRetry,
  renderItem,
  keyExtractor,
  emptyMessage = 'No Data Found',
}: GenericFlatListProps<T>) => {

  
  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}> {error}</Text>
        {/* <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Text style={styles.retryText}>Dobara Try Karo</Text>
        </TouchableOpacity> */}
      </View>
    );
  }

  // Empty state
  if (data.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>{emptyMessage}</Text>
      </View>
    );
  }

  
  return (
    <FlatList
      data={data}
      keyExtractor={keyExtractor}
      // inverted
      renderItem={({ item }) => renderItem(item)}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
    fontSize: 14,
  },
  errorText: {
    color: '#CC0000',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#999',
    fontSize: 15,
  },
  list: {
    padding: 16,
  },
});

export default GenericFlatList;











