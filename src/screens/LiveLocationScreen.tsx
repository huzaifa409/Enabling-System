import React, { useEffect, useState, useCallback } from 'react';
import { Linking } from 'react-native';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  TouchableOpacity,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import socketService from '../services/socketService';
import locationService from '../services/locationService';

const USER_NAME = 'User_' + Math.floor(Math.random() * 1000);
const HEADER_COLOR = '#0c0c45';

interface UserLocation {
  socketId: string;
  name: string;
  lat: number;
  lng: number;
  updatedAt: string;
}

const LiveLocationScreen = () => {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const scale = (size: number) => (width / 375) * size;

  const [myLocation, setMyLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [users, setUsers] = useState<UserLocation[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [status, setStatus] = useState('Disconnected');

  const startTracking = useCallback(async () => {
    try {
      console.log(' Start tracking pressed');
      const granted = await locationService.requestPermission();
      console.log(' Permission result:', granted);
      if (!granted) {
        Alert.alert('Permission Denied', 'Location permission chahiye!');
        return;
      }
      console.log(' Connecting socket...');
      socketService.connect(USER_NAME);
      setStatus('Connected');

      // Listen to other users' locations and disconnections
      socketService.onReceiveLocation((data) => {
        console.log(' Received location from other user:', data);
        setUsers((prevUsers) => {
          const index = prevUsers.findIndex((u) => u.socketId === data.socketId);
          const updatedUser = {
            ...data,
            updatedAt: new Date().toLocaleTimeString(),
          };
          if (index > -1) {
            const newUsers = [...prevUsers];
            newUsers[index] = updatedUser;
            return newUsers;
          } else {
            return [...prevUsers, updatedUser];
          }
        });
      });

      socketService.onUserDisconnected((socketId) => {
        console.log(' User disconnected socket ID:', socketId);
        setUsers((prevUsers) => prevUsers.filter((u) => u.socketId !== socketId));
      });

      console.log(' Starting location watch...');
      locationService.startWatching(
        (lat, lng) => {
          console.log(' Got location:', lat, lng);
          setMyLocation({ lat, lng });
          socketService.sendLocation(lat, lng, USER_NAME);
        },
        (error) => {
          console.log(' Location error:', error);
          Alert.alert('Location Error', error);
        }
      );
      setIsTracking(true);
      console.log(' Tracking started!');
    } catch (error) {
      console.log(' CRASH ERROR:', error);
      Alert.alert('Crash Error', String(error));
    }
  }, []);
  const stopTracking = useCallback(() => {
    locationService.stopWatching();
    socketService.disconnect();
    setIsTracking(false);
    setStatus('Disconnected');
    setUsers([]);
    setMyLocation(null);
  }, []);


  const openInMaps = (lat: number, lng: number, name: string) => {
    const url = `https://www.google.com/maps?q=${lat},${lng}&label=${name}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Maps app Not Opening');
    });
  };

  useEffect(() => {
    return () => {
      locationService.stopWatching();
      socketService.disconnect();
    };
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar backgroundColor={HEADER_COLOR} barStyle="light-content" />

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerIconBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="arrow-back" size={scale(22)} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={[styles.headerTitle, { fontSize: scale(20) }]} numberOfLines={1}>
            Live Location
          </Text>
          <Text style={[styles.headerSub, { fontSize: scale(13) }]} numberOfLines={1}>
            Real-time tracking
          </Text>
        </View>

        <View style={styles.headerRightContainer}>
          <View style={[
            styles.statusDot,
            { backgroundColor: isTracking ? '#00C853' : '#FF1744' }
          ]} />
        </View>
      </View>

      {/* ── My Location Card ── */}
      <View style={styles.myCard}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconCircle, { backgroundColor: '#00C85320' }]}>
            <Icon name="my-location" size={scale(20)} color="#00C853" />
          </View>
          <Text style={[styles.cardTitle, { fontSize: scale(15) }]}>
            My Location ({USER_NAME})
          </Text>
        </View>

        {myLocation ? (
          <View style={styles.coordsBox}>
            <View style={styles.coordRow}>
              <Icon name="location-on" size={scale(16)} color="#6C63FF" />
              <Text style={[styles.coordText, { fontSize: scale(13) }]}>
                Lat: {myLocation.lat.toFixed(6)}
              </Text>
            </View>
            <View style={styles.coordRow}>
              <Icon name="location-on" size={scale(16)} color="#6C63FF" />
              <Text style={[styles.coordText, { fontSize: scale(13) }]}>
                Lng: {myLocation.lng.toFixed(6)}
              </Text>
            </View>
            <Text style={[styles.statusText, { fontSize: scale(12) }]}>
              ● {status}
            </Text>
          </View>
        ) : (
          <Text style={[styles.waitingText, { fontSize: scale(13) }]}>
            {isTracking ? ' Location fetching...' : 'Start tracking'}
          </Text>
        )}
      </View>

      
      <View style={styles.sectionRow}>
        <Icon name="people" size={scale(18)} color="#0c0c45" />
        <Text style={[styles.sectionTitle, { fontSize: scale(15) }]}>
          Connected Users ({users.length})
        </Text>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.socketId}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
        renderItem={({ item }) => (
          <View style={styles.userCard}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconCircle, { backgroundColor: '#6C63FF20' }]}>
                <Icon name="person-pin-circle" size={scale(20)} color="#6C63FF" />
              </View>
              <Text style={[styles.userName, { fontSize: scale(15) }]}>
                {item.name}
              </Text>
            </View>
           <View style={styles.coordsBox}>
  {/* Maps Button */}
  <TouchableOpacity
    style={styles.mapsBtn}
    onPress={() => openInMaps(item.lat, item.lng, item.name)}
    activeOpacity={0.7}
  >
    <Icon name="map" size={scale(16)} color="#fff" />
    <Text style={[styles.mapsBtnText, { fontSize: scale(13) }]}>
      Show on Maps
    </Text>
  </TouchableOpacity>

  {/* Time */}
  <View style={styles.coordRow}>
    <Icon name="access-time" size={scale(13)} color="#999" />
    <Text style={[styles.timeText, { fontSize: scale(12) }]}>
      Updated: {item.updatedAt}
    </Text>
  </View>
</View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Icon name="location-off" size={scale(40)} color="#BDBDBD" />
          
          </View>
        }
      />

      {/* ── Button ── */}
      <View style={styles.btnWrapper}>
        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: isTracking ? '#FF1744' : '#0c0c45' }
          ]}
          onPress={isTracking ? stopTracking : startTracking}
          activeOpacity={0.8}
        >
          <Icon
            name={isTracking ? 'location-off' : 'location-on'}
            size={scale(20)}
            color="#fff"
          />
          <Text style={[styles.buttonText, { fontSize: scale(15) }]}>
            {isTracking ? 'Stop Tracking' : 'Start Tracking'}
          </Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EFEFEF' },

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
  statusDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },

  // My Card
  myCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontWeight: '700',
    color: '#1A1A1A',
  },
  coordsBox: { gap: 6 },
  coordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  coordText: { color: '#333' },
  statusText: { color: '#00C853', fontWeight: '600', marginTop: 4 },
  waitingText: { color: '#999' },

  // Section
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 16,
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: '700',
    color: '#1A1A1A',
  },

  // User Card
  userCard: {
    backgroundColor: '#fff',
    marginBottom: 10,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  userName: {
    fontWeight: '700',
    color: '#1A1A1A',
  },
  timeText: { color: '#999' },

  // Empty
  emptyBox: {
    alignItems: 'center',
    marginTop: 40,
    gap: 12,
  },
  emptyText: { color: '#999', textAlign: 'center' },

  // Button
  btnWrapper: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 10,
    elevation: 4,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
  mapsBtn: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#1565C0',
  paddingVertical: 8,
  paddingHorizontal: 14,
  borderRadius: 8,
  gap: 6,
  alignSelf: 'flex-start',
  marginBottom: 6,
},
mapsBtnText: {
  color: '#fff',
  fontWeight: '600',
},
});

export default LiveLocationScreen;