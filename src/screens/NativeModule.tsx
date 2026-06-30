import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

import {
  getBatteryLevel,
  isWifiConnected,
  getStorageInfo,
  getDeviceInfo,
} from '../services/NativeModuleBridge';

import GenericFlatList from '../components/FlatList';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const HEADER_COLOR = '#0c0c45';

const NativeModuleScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { width } = useWindowDimensions();
  const scale = (size: number) => (width / 375) * size;

  const [battery, setBattery] = useState<number | null>(null);
  const [wifi, setWifi] = useState<boolean | null>(null);
  const [storage, setStorage] = useState<any | null>(null);
  const [deviceInfo, setDeviceInfo] = useState<any | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAllData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const batteryResult = await getBatteryLevel();
      const wifiResult = await isWifiConnected();
      const storageResult = await getStorageInfo();
      const deviceResult = await getDeviceInfo();

      setBattery(batteryResult);
      setWifi(wifiResult);
      setStorage(storageResult);
      setDeviceInfo(deviceResult);

    } catch {
      setError('Loading Data Failed');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const deviceInfoList = deviceInfo
    ? [
        { id: '1', label: 'Brand', value: deviceInfo.brand },
        { id: '2', label: 'Model', value: deviceInfo.model },
        { id: '3', label: 'Manufacturer', value: deviceInfo.manufacturer },
        { id: '4', label: 'Device', value: deviceInfo.device },
        { id: '5', label: 'Android Version', value: deviceInfo.androidVersion },
        { id: '6', label: 'SDK Version', value: String(deviceInfo.sdkVersion) },
      ]
    : [];

  const getBatteryColor = () => {
    if (battery === null) return '#999';
    if (battery > 60) return '#4CAF50';
    if (battery > 30) return '#FF9800';
    return '#F44336';
  };

  const getStorageColor = () => {
    if (!storage) return '#6C63FF';

    const percent = (storage.used / storage.total) * 100;
    if (percent < 60) return '#4CAF50';
    if (percent < 85) return '#FF9800';
    return '#F44336';
  };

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
              Native Modules
            </Text>
            <Text style={[styles.headerSub, { fontSize: scale(13) }]} numberOfLines={1}>
              Device & Hardware Info
            </Text>
          </View>

          <TouchableOpacity 
            style={styles.headerRightContainer}
            onPress={fetchAllData}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Icon name="refresh" size={scale(22)} color="#fff" />
            )}
          </TouchableOpacity>
        </View>

        {/* ───── ERROR ───── */}
        {error && (
          <View style={styles.errorBox}>
            <Icon name="error-outline" size={18} color="#CC0000" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* ───── CARDS ───── */}
        <View style={styles.row}>

          <View style={[styles.smallCard, { borderTopColor: getBatteryColor() }]}>
            <Icon name="battery-std" size={32} color={getBatteryColor()} />
            <Text style={styles.smallValue}>
              {battery !== null ? `${battery}%` : '--'}
            </Text>
            <Text style={styles.smallLabel}>Battery</Text>
          </View>

          <View style={[styles.smallCard, { borderTopColor: wifi ? '#4CAF50' : '#F44336' }]}>
            <Icon name={wifi ? 'wifi' : 'wifi-off'} size={32} color={wifi ? '#4CAF50' : '#F44336'} />
            <Text style={[styles.smallValue, { color: wifi ? '#4CAF50' : '#F44336' }]}>
              {wifi === null ? '--' : wifi ? 'Connected' : 'Disconnected'}
            </Text>
            <Text style={styles.smallLabel}>WiFi</Text>
          </View>

        </View>

        {/* ───── STORAGE ───── */}
        <View style={styles.storageCard}>
          <View style={styles.sectionHeader}>
            <Icon name="storage" size={22} color="#6C63FF" />
            <Text style={styles.sectionTitle}>Storage</Text>
          </View>

          {storage ? (
            <>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${(storage.used / storage.total) * 100}%`,
                      backgroundColor: getStorageColor(),
                    },
                  ]}
                />
              </View>

              <View style={styles.storageRow}>
                <Text>{storage.total} GB</Text>
                <Text style={{ color: '#F44336' }}>{storage.used} GB</Text>
                <Text style={{ color: '#4CAF50' }}>{storage.available} GB</Text>
              </View>
            </>
          ) : (
            <Text style={styles.loadingText}>Loading...</Text>
          )}
        </View>

        {/* ───── DEVICE INFO ───── */}
        <View style={styles.deviceCard}>
          <View style={styles.sectionHeader}>
            <Icon name="phone-android" size={22} color="#6C63FF" />
            <Text style={styles.sectionTitle}>Device Info</Text>
          </View>

          <GenericFlatList
            data={deviceInfoList}
            isLoading={isLoading}
            error={error}
            onRetry={fetchAllData}
            keyExtractor={(item) => item.id}
            renderItem={(item) => (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={styles.infoValue}>{item.value}</Text>
              </View>
            )}
            emptyMessage="Device info Not Found"
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

export default NativeModuleScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },

  // ───── HEADER ─────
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

  // ───── ERROR ─────
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE5E5',
    margin: 16,
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },

  errorText: {
    color: '#CC0000',
  },

  // ───── CARDS ─────
  row: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },

  smallCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderTopWidth: 4,
    elevation: 2,
  },

  smallValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 6,
  },

  smallLabel: {
    fontSize: 12,
    color: '#999',
  },

  // ───── STORAGE ─────
  storageCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    borderTopWidth: 5,
    borderTopColor: '#6C63FF',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },

  sectionTitle: {
    fontWeight: '700',
  },

  progressBar: {
    height: 10,
    backgroundColor: '#eee',
    borderRadius: 5,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
  },

  storageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },

  // ───── DEVICE ─────
  deviceCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },

  infoLabel: {
    color: '#999',
  },

  infoValue: {
    fontWeight: '600',
  },

  loadingText: {
    textAlign: 'center',
    padding: 16,
    color: '#999',
  },
});