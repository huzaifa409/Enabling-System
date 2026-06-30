import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
  PermissionsAndroid,
  Platform,
  AppState,
  TouchableOpacity
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  startCompass,
  stopCompass,
  subscribeToCompassData,
  subscribeToCompassError,
} from '../services/NativeModuleBridge';
import { CompassData } from '../services/NativeModuleBridge';
import { useNavigation } from '@react-navigation/native';

const TARGET_LAT = 33.63602188255689;
const TARGET_LNG = 73.07432848348849;
const TARGET_NAME = 'Silk Center RawalPindi';

const CompassScreen = () => {
  const navigation=useNavigation();
  const [compassData, setCompassData] = useState<CompassData | null>(null);
  const [error, setError] = useState<string | null>(null);


  const currentArrowAngle = useRef(0);
  const currentCompassDegree = useRef(0);

  const arrowRotation = useRef(new Animated.Value(0)).current;
  const compassRotation = useRef(new Animated.Value(0)).current;

 
  const requestLocationPermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'Compass needs your location',
            buttonPositive: 'Allow',
            buttonNegative: 'Deny',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
      return true;
    } catch {
      return false;
    }
  };


  const shortestAngle = (from: number, to: number): number => {
    let diff = (to - from + 540) % 360 - 180;
    return from + diff;
  };


  const rotateArrow = (angle: number) => {
    const smoothed = shortestAngle(currentArrowAngle.current, angle);
    currentArrowAngle.current = smoothed % 360;
    Animated.timing(arrowRotation, {
      toValue: smoothed,
      duration: 150,
      useNativeDriver: true,
    }).start();
  };

  const rotateCompass = (degree: number) => {
    const smoothed = shortestAngle(currentCompassDegree.current, -degree);
    currentCompassDegree.current = smoothed % 360;
    Animated.timing(compassRotation, {
      toValue: smoothed,
      duration: 150,
      useNativeDriver: true,
    }).start();
  };


  useEffect(() => {
    let dataSubscription: any;
    let errorSubscription: any;

    const init = async ()=> {
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) {
        setError('Location permission denied');
        return;
      }

      startCompass();

      dataSubscription = subscribeToCompassData((data: CompassData) => {
        if (!data) return;



        //  console.log('=== COMPASS DATA ===');
        // console.log('Degree:', data?.degree ?? 'null');
        // console.log('Bearing:', data?.bearing ?? 'null');
        // console.log('Arrow Angle:', data?.arrowAngle ?? 'null');
        // console.log('Distance KM:', data?.distanceKm ?? 'null');
        // console.log('Distance Meters:', data?.distanceMeters ?? 'null');
        // console.log('Is On Track:', data?.isOnTrack ?? 'null');
        // console.log('Time Minutes:', data?.timeMinutes ?? 'null');
        // console.log('Cardinal:', data?.cardinal ?? 'null');
        // console.log('Location Available:', data?.locationAvailable ?? 'null');
       




        setCompassData(data);
        rotateArrow(data.arrowAngle ?? 0);
        rotateCompass(data.degree ?? 0);
      });


      errorSubscription = subscribeToCompassError((data) => {
        setError(data?.error ?? 'Unknown error');
      });
    };

    init();


    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        startCompass();
      } else {
        stopCompass();
      }
    });

    return () => {
      dataSubscription?.remove();
      errorSubscription?.remove();
      appStateSub.remove();
      stopCompass();
    };
  }, []);


  const getDistanceText = () => {
    if (!compassData?.locationAvailable) return 'Getting GPS...';
    const km = compassData?.distanceKm ?? 0;
    const meters = compassData?.distanceMeters ?? 0;
    if (km >= 1) return `${km} km`;
    return `${Math.round(meters)} m`;
  };

  const getTimeText = () => {
    if (!compassData?.locationAvailable) return '--';
    const minutes = compassData?.timeMinutes ?? 0;
    if (minutes < 1) return '< 1 min';
    return `${minutes} min`;
  };

  const arrowColor = compassData?.isOnTrack ? '#2196F3' : '#F44336';

  const arrowRotateInterpolate = arrowRotation.interpolate({
    inputRange: [-720, 720],
    outputRange: ['-720deg', '720deg'],
  });

  const compassRotateInterpolate = compassRotation.interpolate({
    inputRange: [-720, 720],
    outputRange: ['-720deg', '720deg'],
  });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="#0c0c45" />

      
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerIconBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="arrow-back-ios" size={20} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={[styles.headerTitle, { fontSize: 20 }]} numberOfLines={1}>
            Direction to Target
          </Text>
          <Text style={[styles.headerSub, { fontSize: 13 }]} numberOfLines={1}>
            Find your way
          </Text>
        </View>

        <View style={styles.headerRightContainer}>
          <View style={styles.gpsChip}>
            <Icon
              name="gps-fixed"
              size={18}
              color={compassData?.locationAvailable ? '#4CAF50' : '#FF9800'}
            />
          </View>
        </View>
      </View>


      <View style={styles.targetCard}>
        <View style={styles.targetIconBox}>
          <Icon name="location-on" size={22} color="#6C63FF" />
        </View>
        <View style={styles.targetInfo}>
          <Text style={styles.targetLabel}>Target Location</Text>
          <Text style={styles.targetCoords}>
            {TARGET_LAT.toFixed(5)}° N, {TARGET_LNG.toFixed(5)}° E
          </Text>
          <Text style={styles.targetName}>{TARGET_NAME}</Text>
        </View>
      </View>

  
      {error && (
        <View style={styles.errorBox}>
          <Icon name="error-outline" size={16} color="#CC0000" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}


      <View style={styles.compassArea}>


        <Animated.View
          style={[
            styles.compassCircle,
            { transform: [{ rotate: compassRotateInterpolate }] },
          ]}
        >
          <Text style={[styles.compassLabel, styles.labelN]}>N</Text>
          <Text style={[styles.compassLabel, styles.labelS]}>S</Text>
          <Text style={[styles.compassLabel, styles.labelE]}>E</Text>
          <Text style={[styles.compassLabel, styles.labelW]}>W</Text>
          {[...Array(36)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.tick,
                {
                  transform: [
                    { rotate: `${i * 10}deg` },
                    { translateY: -118 },
                  ],
                  height: i % 9 === 0 ? 16 : 8,
                  backgroundColor:
                    i % 9 === 0 ? '#fff' : 'rgba(255,255,255,0.3)',
                },
              ]}
            />
          ))}
        </Animated.View>

      
        <Animated.View
          style={[
            styles.arrowContainer,
            { transform: [{ rotate: arrowRotateInterpolate }] },
          ]}
        >
          <Icon name="navigation" size={70} color={arrowColor} />
        </Animated.View>

       
        {/* <Text style={styles.degreeText}>
          {Math.round(compassData?.degree ?? 0)}°
        </Text> */}

      </View>


      <View style={styles.infoBox}>
        <View style={styles.infoItem}>
          <View style={[styles.infoIcon, { backgroundColor: '#EDE7FF' }]}>
            <Icon name="location-on" size={20} color="#6C63FF" />
          </View>
          <Text style={styles.infoValue}>{getDistanceText()}</Text>
          <Text style={styles.infoLabel}>Distance</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoItem}>
          <View style={[styles.infoIcon, {
            backgroundColor: compassData?.isOnTrack ? '#E8F5E9' : '#FFEBEE',
          }]}>
            <Icon
              name={compassData?.isOnTrack ? 'check-circle' : 'cancel'}
              size={20}
              color={compassData?.isOnTrack ? '#4CAF50' : '#F44336'}
            />
          </View>
          <Text style={[styles.infoValue, {
            color: compassData?.isOnTrack ? '#4CAF50' : '#F44336',
          }]}>
            {compassData?.isOnTrack ? 'On Track' : 'Off Track'}
          </Text>
          <Text style={styles.infoLabel}>Status</Text>
        </View>
      </View>

    
      <View style={[styles.bottomBox, {
        backgroundColor: compassData?.isOnTrack ? '#1A1A2E' : '#7F0000',
      }]}>
        <View style={styles.bottomLeft}>
          <Icon
            name={compassData?.isOnTrack ? 'explore' : 'explore-off'}
            size={36}
            color={compassData?.isOnTrack ? '#4CAF50' : '#FF5252'}
          />
          <View style={styles.bottomTextBox}>
            <Text style={styles.bottomTitle}>
              {compassData?.isOnTrack ? 'Right Direction!' : 'Wrong Direction!'}
            </Text>
            <Text style={styles.bottomSubtitle}>
              {compassData?.isOnTrack
                ? 'Keep going — You are on the right track'
                : 'Stop — Turn around, wrong direction'}
            </Text>
          </View>
        </View>
        <View style={styles.etaBox}>
          <Text style={styles.etaLabel}>ETA</Text>
          <Text style={styles.etaValue}>{getTimeText()}</Text>
        </View>
      </View>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  // Header
  header: {
    backgroundColor: '#0c0c45',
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

gpsChip: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  width: 36,
  height: 36,
},

gpsChipText: {
  fontSize: 11,
  fontWeight: '600',
},
  targetCard: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },
  targetIconBox: {
    backgroundColor: '#EDE7FF',
    padding: 10,
    borderRadius: 10,
    marginRight: 12,
  },
  targetInfo: { flex: 1 },
  targetLabel: { fontSize: 11, color: '#999' },
  targetCoords: { fontSize: 15, fontWeight: 'bold', color: '#1A1A2E' },
  targetName: { fontSize: 12, color: '#6C63FF', marginTop: 2 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE5E5',
    marginHorizontal: 12,
    padding: 10,
    borderRadius: 8,
    gap: 8,
    marginBottom: 4,
  },
  errorText: { color: '#CC0000', fontSize: 12, flex: 1 },
  compassArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1A1A2E',
    marginHorizontal: 12,
    borderRadius: 16,
    marginBottom: 8,
  },
  compassCircle: {
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
  },
  compassLabel: {
    position: 'absolute',
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  labelN: { top: 10, color: '#FF5252' },
  labelS: { bottom: 10 },
  labelE: { right: 10 },
  labelW: { left: 10 },
  tick: { position: 'absolute', width: 2 },
  arrowContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  degreeText: {
    position: 'absolute',
    bottom: 20,
    fontSize: 18,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.7)',
  },
  infoBox: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    elevation: 2,
    marginBottom: 8,
  },
  infoItem: { flex: 1, alignItems: 'center', gap: 4 },
  infoIcon: { padding: 8, borderRadius: 20 },
  infoValue: { fontSize: 18, fontWeight: 'bold', color: '#1A1A2E' },
  infoLabel: { fontSize: 11, color: '#999', textTransform: 'uppercase' },
  divider: { width: 1, backgroundColor: '#F0F0F0', marginVertical: 4 },
  bottomBox: {
    marginHorizontal: 12,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  bottomLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  bottomTextBox: { flex: 1 },
  bottomTitle: { fontSize: 15, fontWeight: 'bold', color: '#fff' },
  bottomSubtitle: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  etaBox: { alignItems: 'center' },
  etaLabel: { fontSize: 10, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' },
  etaValue: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
});

export default CompassScreen;