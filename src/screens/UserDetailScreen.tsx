import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import { User, getUsers } from '../services/userService';

type UserDetailRouteProp = RouteProp<RootStackParamList, 'UserDetail'>;

const HEADER_COLOR = '#0c0c45';

const UserDetailScreen = () => {
  const route = useRoute<UserDetailRouteProp>();
  const navigation = useNavigation();
  const { logout } = useAuth();
  const { width } = useWindowDimensions();

  const scale = (size: number) => (width / 375) * size;

  const { userId, userName } = route.params;

  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserDetail = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const allUsers = await getUsers();
      const found = allUsers.find(u => u.id === userId);

      if (found) setUser(found);
      else setError('User not Found');
    } catch {
      setError('Error in Loading Details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserDetail();
  }, []);

  const InfoRow = ({ label, value }: { label: string; value: string }) => (
    <View style={styles.infoRow}>
      <Text style={[styles.label, { fontSize: scale(13) }]}>{label}</Text>
      <Text style={[styles.value, { fontSize: scale(13) }]}>{value}</Text>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text>Loading...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>

        <TouchableOpacity style={styles.retryButton} onPress={fetchUserDetail}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ───── HEADER ───── */}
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
              User Detail
            </Text>
            <Text style={[styles.headerSub, { fontSize: scale(13) }]} numberOfLines={1}>
              Profile Information
            </Text>
          </View>

          <View style={styles.headerRightContainer} />
        </View>

        {/* ───── PROFILE SECTION ───── */}
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Text style={[styles.avatarText, { fontSize: scale(26) }]}>
              {userName.charAt(0).toUpperCase()}
            </Text>
          </View>

          <Text style={[styles.name, { fontSize: scale(20) }]}>
            {userName}
          </Text>

          <Text style={[styles.username, { fontSize: scale(13) }]}>
            @{user?.username}
          </Text>
        </View>

        {/* ───── DETAILS CARD ───── */}
        {user && (
          <View style={styles.card}>

            <Text style={styles.sectionTitle}>Basic Info</Text>
            <InfoRow label="Email" value={user.email} />
            <InfoRow label="Phone" value={user.phone} />
            <InfoRow label="Website" value={user.website} />

            <Text style={styles.sectionTitle}>Address</Text>
            <InfoRow label="Street" value={user.address.street} />
            <InfoRow label="City" value={user.address.city} />
            <InfoRow label="Zipcode" value={user.address.zipcode} />

            <Text style={styles.sectionTitle}>Company</Text>
            <InfoRow label="Name" value={user.company.name} />

          </View>
        )}

        {/* ───── LOGOUT ───── */}
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

export default UserDetailScreen;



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

  // ───── PROFILE ─────
  profileSection: {
    backgroundColor: HEADER_COLOR,
    alignItems: 'center',
    paddingBottom: 30,
  },

  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },

  avatarText: {
    fontWeight: 'bold',
    color: HEADER_COLOR,
  },

  name: {
    fontWeight: '700',
    color: '#fff',
  },

  username: {
    color: '#D6D3FF',
    marginTop: 4,
  },

  // ───── CARD ─────
  card: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,

    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  sectionTitle: {
    fontWeight: '700',
    color: '#1A1A2E',
    marginTop: 16,
    marginBottom: 8,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },

  label: {
    color: '#999',
    flex: 1,
  },

  value: {
    color: '#1A1A2E',
    flex: 2,
    textAlign: 'right',
  },

  // ───── STATES ─────
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  errorText: {
    color: 'red',
    marginBottom: 12,
  },

  retryButton: {
    backgroundColor: HEADER_COLOR,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },

  retryText: {
    color: '#fff',
    fontWeight: '600',
  },

  logoutButton: {
    backgroundColor: '#FF4444',
    margin: 16,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 40,
  },

  logoutText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});