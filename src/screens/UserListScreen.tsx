import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { getUsers, User } from '../services/userService';
import GenericFlatList from '../components/FlatList';

type NavigationProp = StackNavigationProp<RootStackParamList, 'UserList'>;

const HEADER_COLOR = '#0c0c45';

const UserListScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { width } = useWindowDimensions();
  const scale = (size: number) => (width / 375) * size;

  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      setError('Cannot Load Users, Check Your Network');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const renderUser = (user: User) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        navigation.navigate('UserDetail', {
          userId: user.id,
          userName: user.name,
        })
      }
    >
      <View style={styles.avatar}>
        <Text style={[styles.avatarText, { fontSize: scale(16) }]}>
          {user.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.info}>
        <Text style={[styles.name, { fontSize: scale(15) }]} numberOfLines={1}>
          {user.name}
        </Text>
        <Text style={[styles.email, { fontSize: scale(12) }]} numberOfLines={1}>
          {user.email}
        </Text>
        <Text style={[styles.company, { fontSize: scale(11) }]} numberOfLines={1}>
          {user.company.name}
        </Text>
      </View>

      <Icon name="chevron-right" size={scale(22)} color="#6C63FF" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* ─── Header ─── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerIconBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="arrow-back-ios" size={scale(20)} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={[styles.headerTitle, { fontSize: scale(20) }]} numberOfLines={1}>
            Users
          </Text>
          <Text style={[styles.headerSub, { fontSize: scale(13) }]} numberOfLines={1}>
            Fetch from JSONPlaceholder
          </Text>
        </View>

        <View style={styles.headerRightContainer} />
      </View>

      {/* ─── List ─── */}
      <GenericFlatList<User>
        data={users}
        isLoading={isLoading}
        error={error}
        onRetry={fetchUsers}
        keyExtractor={(user) => user.id.toString()}
        renderItem={renderUser}
        emptyMessage="No User Found"
      />
    </SafeAreaView>
  );
};

export default UserListScreen;




const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },

  // Header
  header: {
    backgroundColor: HEADER_COLOR,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
    marginLeft: 8,
  },
  headerTitle: {
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  headerSub: {
    color: '#D6D3FF',
    marginTop: 2,
    fontWeight: '500',
  },
  headerRightContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // CARD
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',

    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  avatarText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  info: {
    flex: 1,
  },

  name: {
    fontWeight: '600',
    color: '#1A1A2E',
  },

  email: {
    color: '#666',
    marginTop: 2,
  },

  company: {
    color: '#999',
    marginTop: 3,
  },
});