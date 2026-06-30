import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import Icon from 'react-native-vector-icons/MaterialIcons';
import GenericFlatList from '../components/FlatList'; 
// ─── Types ────────────────────────────────────────────────────────────────────

type NavigationProp = StackNavigationProp<RootStackParamList, 'Dashboard'>;

interface DashboardItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  screen: keyof RootStackParamList;
  color: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const dashboardItems: DashboardItem[] = [
  {
    id: '1',
    title: 'FlatList',
    description: 'Fetch users from JSONPlaceholder',
    iconName: 'people',
    screen: 'UserList',
    color: '#6C63FF',
  },
  {
    id: '2',
    title: 'Native Modules',
    description: 'Battery, Wi-Fi, storage & device info',
    iconName: 'phone-android',
    screen: 'NativeModule',
    color: '#FF6B6B',
  },
  {
    id: '3',
    title: 'Motion Sensor',
    description: 'Tilt your phone to move the ball',
    iconName: 'sports-baseball',
    screen: 'MotionSensor',
    color: '#4FC3F7',
  },
  {
    id: '4',
    title: 'Compass',
    description: 'Navigate to the target',
    iconName: 'explore',
    screen: 'Compass',
    color: '#FF9800',
  },
  {
    id: '5',
    title: 'Live Location',
    description: 'Share your real-time location',
    iconName: 'location-on',
    screen: 'LiveLocation',
    color: '#00C853',
  },

  {
    id: '6',
  title: 'Documents',
  description: 'Pick, save & view your files',
  iconName: 'description',
  screen: 'DocumentUpload',
  color: '#6C63FF',
  }

];



interface TileProps {
  item: DashboardItem;
  onPress: (screen: keyof RootStackParamList) => void;
}

const DashboardTile = ({ item, onPress }: TileProps) => {
  const { width } = useWindowDimensions();
  const scale = (size: number) => (width / 375) * size;

  return (
    <TouchableOpacity
      style={styles.tile}
      onPress={() => onPress(item.screen)}
      activeOpacity={0.65}
    >
     
      <View style={[styles.tileIcon, { backgroundColor: item.color + '1A' }]}>
        <Icon name={item.iconName} size={scale(22)} color={item.color} />
      </View>

      
      <View style={styles.tileText}>
        <Text style={styles.tileTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.tileDesc} numberOfLines={1}>
          {item.description}
        </Text>
      </View>

      {/* Chevron */}
      <Icon name="chevron-right" size={scale(20)} color="#BDBDBD" />
    </TouchableOpacity>
  );
};



const HEADER_COLOR = '#0c0c45';

const DashboardScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { logout } = useAuth();
  const { width } = useWindowDimensions();
  const scale = (size: number) => (width / 375) * size;

  const handleItemPress = (screen: keyof RootStackParamList) => {
    navigation.navigate(screen as any);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar backgroundColor={HEADER_COLOR} barStyle="light-content" />

      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerIconBtn} />

        <View style={styles.headerTextContainer}>
          <Text style={[styles.headerTitle, { fontSize: scale(22) }]} numberOfLines={1}>
            Welcome Back
          </Text>
          <Text style={[styles.headerSub, { fontSize: scale(13) }]} numberOfLines={1}>
            Tasks
          </Text>
        </View>

        <TouchableOpacity
          style={styles.headerRightContainer}
          onPress={logout}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="logout" size={scale(22)} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ── Your existing GenericFlatList ── */}
      <GenericFlatList<DashboardItem>
        data={[...dashboardItems].reverse()}   // reverse array → inverted order
        isLoading={false}
        error={null}
        onRetry={() => {}}
        keyExtractor={item => item.id}
        renderItem={item => (
          <DashboardTile item={item} onPress={handleItemPress} />
        )}
        emptyMessage="No tasks available"
      />
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EFEFEF',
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

  // Tile
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 14,
    marginBottom: 10,
    borderRadius: 0,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  tileIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tileText: {
    flex: 1,
  },
  tileTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 3,
    letterSpacing: 0.1,
  },
  tileDesc: {
    fontSize: 12,
    color: '#888',
    lineHeight: 17,
  },
  separator: {
    height: 0, // gap handled by marginBottom on tile
  },
});

export default DashboardScreen;