// import React, { useEffect, useRef, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Animated,
//   StatusBar,
//   PermissionsAndroid,
//   Platform,
//   AppState,
//   Dimensions,
//   SafeAreaView,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import {
//   startCompass,
//   stopCompass,
//   subscribeToCompassData,
//   subscribeToCompassError,
// } from '../services/NativeModuleBridge';
// import { CompassData } from '../services/NativeModuleBridge';

// // ─── Responsive helpers ───────────────────────────────────────
// const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
// const isSmall = SCREEN_H < 680;
// const isTall  = SCREEN_H > 850;

// const rs = (small: number, normal: number, large?: number) => {
//   if (isSmall) return small;
//   if (isTall && large !== undefined) return large;
//   return normal;
// };

// // Compass circle: 68% of screen width, max 280
// const COMPASS_SIZE = Math.min(Math.round(SCREEN_W * 0.68), 280);
// const ARROW_SIZE   = Math.round(COMPASS_SIZE * 0.27);
// const TICK_RADIUS  = COMPASS_SIZE / 2 - 12;

// const TARGET_LAT  = 33.63602188255689;
// const TARGET_LNG  = 73.07432848348849;
// const TARGET_NAME = 'Silk Center RawalPindi';

// const CompassScreen = () => {
//   const [compassData, setCompassData] = useState<CompassData | null>(null);
//   const [error, setError]             = useState<string | null>(null);

//   const currentArrowAngle    = useRef(0);
//   const currentCompassDegree = useRef(0);
//   const arrowRotation        = useRef(new Animated.Value(0)).current;
//   const compassRotation      = useRef(new Animated.Value(0)).current;

//   // ─── Permission ──────────────────────────────────────────────
//   const requestLocationPermission = async (): Promise<boolean> => {
//     try {
//       if (Platform.OS === 'android') {
//         const granted = await PermissionsAndroid.request(
//           PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
//           {
//             title: 'Location Permission',
//             message: 'Compass needs your location',
//             buttonPositive: 'Allow',
//             buttonNegative: 'Deny',
//           }
//         );
//         return granted === PermissionsAndroid.RESULTS.GRANTED;
//       }
//       return true;
//     } catch {
//       return false;
//     }
//   };

//   // ─── Smooth rotation ─────────────────────────────────────────
//   const shortestAngle = (from: number, to: number): number => {
//     const diff = (to - from + 540) % 360 - 180;
//     return from + diff;
//   };

//   const rotateArrow = (angle: number) => {
//     const smoothed = shortestAngle(currentArrowAngle.current, angle);
//     currentArrowAngle.current = smoothed % 360;
//     Animated.timing(arrowRotation, {
//       toValue: smoothed,
//       duration: 150,
//       useNativeDriver: true,
//     }).start();
//   };

//   const rotateCompass = (degree: number) => {
//     const smoothed = shortestAngle(currentCompassDegree.current, -degree);
//     currentCompassDegree.current = smoothed % 360;
//     Animated.timing(compassRotation, {
//       toValue: smoothed,
//       duration: 150,
//       useNativeDriver: true,
//     }).start();
//   };

//   // ─── Lifecycle ───────────────────────────────────────────────
//   useEffect(() => {
//     let dataSubscription: any;
//     let errorSubscription: any;

//     const init = async () => {
//       const hasPermission = await requestLocationPermission();
//       if (!hasPermission) { setError('Location permission denied'); return; }

//       startCompass();

//       dataSubscription = subscribeToCompassData((data: CompassData) => {
//         if (!data) return;
//         setCompassData(data);
//         rotateArrow(data.arrowAngle ?? 0);
//         rotateCompass(data.degree ?? 0);
//       });

//       errorSubscription = subscribeToCompassError((data) => {
//         setError(data?.error ?? 'Unknown error');
//       });
//     };

//     init();

//     const appStateSub = AppState.addEventListener('change', (state) => {
//       if (state === 'active') startCompass();
//       else stopCompass();
//     });

//     return () => {
//       dataSubscription?.remove();
//       errorSubscription?.remove();
//       appStateSub.remove();
//       stopCompass();
//     };
//   }, []);

//   // ─── Display helpers ─────────────────────────────────────────
//   const getDistanceText = () => {
//     if (!compassData?.locationAvailable) return 'Getting GPS...';
//     const km     = compassData?.distanceKm ?? 0;
//     const meters = compassData?.distanceMeters ?? 0;
//     return km >= 1 ? `${km} km` : `${Math.round(meters)} m`;
//   };

//   const getTimeText = () => {
//     if (!compassData?.locationAvailable) return '--';
//     const minutes = compassData?.timeMinutes ?? 0;
//     return minutes < 1 ? '< 1 min' : `${minutes} min`;
//   };

//   const arrowColor = compassData?.isOnTrack ? '#2196F3' : '#F44336';

//   const arrowRotateInterpolate = arrowRotation.interpolate({
//     inputRange: [-720, 720],
//     outputRange: ['-720deg', '720deg'],
//   });

//   const compassRotateInterpolate = compassRotation.interpolate({
//     inputRange: [-720, 720],
//     outputRange: ['-720deg', '720deg'],
//   });

//   return (
//     <SafeAreaView style={styles.safe}>
//       <StatusBar barStyle="light-content" backgroundColor="#0c0c45" />

//       {/* ── Header ── */}
//       <View style={styles.header}>
//         <Text style={styles.headerTitle}>Direction to Target</Text>
//         <View style={styles.gpsChip}>
//           <Icon
//             name="gps-fixed"
//             size={11}
//             color={compassData?.locationAvailable ? '#4CAF50' : '#FF9800'}
//           />
//           <Text style={[
//             styles.gpsChipText,
//             { color: compassData?.locationAvailable ? '#4CAF50' : '#FF9800' }
//           ]}>
//             {compassData?.locationAvailable ? 'GPS Active' : 'Getting GPS...'}
//           </Text>
//         </View>
//       </View>

//       {/* ── Target Card ── */}
//       <View style={styles.targetCard}>
//         <View style={styles.targetIconBox}>
//           <Icon name="location-on" size={rs(18, 22)} color="#6C63FF" />
//         </View>
//         <View style={styles.targetInfo}>
//           <Text style={styles.targetLabel}>Target Location</Text>
//           <Text style={styles.targetCoords} numberOfLines={1} adjustsFontSizeToFit>
//             {TARGET_LAT.toFixed(5)}° N, {TARGET_LNG.toFixed(5)}° E
//           </Text>
//           <Text style={styles.targetName}>{TARGET_NAME}</Text>
//         </View>
//       </View>

//       {/* ── Error ── */}
//       {error && (
//         <View style={styles.errorBox}>
//           <Icon name="error-outline" size={14} color="#CC0000" />
//           <Text style={styles.errorText} numberOfLines={2}>{error}</Text>
//         </View>
//       )}

//       {/* ── Compass ── */}
//       <View style={styles.compassArea}>

//         {/* Rotating ring */}
//         <Animated.View style={[
//           styles.compassCircle,
//           { transform: [{ rotate: compassRotateInterpolate }] },
//         ]}>
//           <Text style={[styles.compassLabel, styles.labelN]}>N</Text>
//           <Text style={[styles.compassLabel, styles.labelS]}>S</Text>
//           <Text style={[styles.compassLabel, styles.labelE]}>E</Text>
//           <Text style={[styles.compassLabel, styles.labelW]}>W</Text>
//           {[...Array(36)].map((_, i) => (
//             <View
//               key={i}
//               style={[
//                 styles.tick,
//                 {
//                   transform: [
//                     { rotate: `${i * 10}deg` },
//                     { translateY: -TICK_RADIUS },
//                   ],
//                   height: i % 9 === 0 ? rs(12, 16) : rs(6, 8),
//                   backgroundColor: i % 9 === 0 ? '#fff' : 'rgba(255,255,255,0.3)',
//                 },
//               ]}
//             />
//           ))}
//         </Animated.View>

//         {/* Direction arrow */}
//         <Animated.View style={[
//           styles.arrowContainer,
//           { transform: [{ rotate: arrowRotateInterpolate }] },
//         ]}>
//           <Icon name="navigation" size={ARROW_SIZE} color={arrowColor} />
//         </Animated.View>

//         {/* Degree readout */}
//         <Text style={styles.degreeText}>
//           {Math.round(compassData?.degree ?? 0)}°
//         </Text>

//       </View>

//       {/* ── Info Row ── */}
//       <View style={styles.infoBox}>
//         <View style={styles.infoItem}>
//           <View style={[styles.infoIcon, { backgroundColor: '#EDE7FF' }]}>
//             <Icon name="straighten" size={rs(16, 20)} color="#6C63FF" />
//           </View>
//           <Text style={styles.infoValue} numberOfLines={1} adjustsFontSizeToFit>
//             {getDistanceText()}
//           </Text>
//           <Text style={styles.infoLabel}>Distance</Text>
//         </View>

//         <View style={styles.divider} />

//         <View style={styles.infoItem}>
//           <View style={[styles.infoIcon, {
//             backgroundColor: compassData?.isOnTrack ? '#E8F5E9' : '#FFEBEE',
//           }]}>
//             <Icon
//               name={compassData?.isOnTrack ? 'check-circle' : 'cancel'}
//               size={rs(16, 20)}
//               color={compassData?.isOnTrack ? '#4CAF50' : '#F44336'}
//             />
//           </View>
//           <Text style={[styles.infoValue, {
//             color: compassData?.isOnTrack ? '#4CAF50' : '#F44336',
//           }]}>
//             {compassData?.isOnTrack ? 'On Track' : 'Off Track'}
//           </Text>
//           <Text style={styles.infoLabel}>Status</Text>
//         </View>
//       </View>

//       {/* ── Bottom Bar ── */}
//       <View style={[styles.bottomBox, {
//         backgroundColor: compassData?.isOnTrack ? '#1A1A2E' : '#7F0000',
//       }]}>
//         <View style={styles.bottomLeft}>
//           <Icon
//             name={compassData?.isOnTrack ? 'explore' : 'explore-off'}
//             size={rs(28, 36)}
//             color={compassData?.isOnTrack ? '#4CAF50' : '#FF5252'}
//           />
//           <View style={styles.bottomTextBox}>
//             <Text style={styles.bottomTitle}>
//               {compassData?.isOnTrack ? 'Right Direction!' : 'Wrong Direction!'}
//             </Text>
//             <Text style={styles.bottomSubtitle} numberOfLines={2}>
//               {compassData?.isOnTrack
//                 ? 'Keep going — You are on the right track'
//                 : 'Stop — Turn around, wrong direction'}
//             </Text>
//           </View>
//         </View>
//         <View style={styles.etaBox}>
//           <Text style={styles.etaLabel}>ETA</Text>
//           <Text style={styles.etaValue}>{getTimeText()}</Text>
//         </View>
//       </View>

//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   safe: {
//     flex: 1,
//     backgroundColor: '#0c0c45', // matches header so SafeArea bg looks right
//   },
//   header: {
//     backgroundColor: '#0c0c45',
//     paddingVertical: rs(10, 14),
//     paddingHorizontal: 20,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   headerTitle: {
//     fontSize: rs(16, 18, 20),
//     fontWeight: 'bold',
//     color: '#fff',
//     textAlign: 'center',
//     flex: 1,
//   },
//   gpsChip: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 4,
//     position: 'absolute',
//     right: 16,
//   },
//   gpsChipText: {
//     fontSize: rs(9, 11),
//     fontWeight: '600',
//   },

//   // Target card
//   targetCard: {
//     backgroundColor: '#fff',
//     marginHorizontal: 12,
//     marginTop: 10,
//     marginBottom: 6,
//     borderRadius: 12,
//     padding: rs(8, 12),
//     flexDirection: 'row',
//     alignItems: 'center',
//     elevation: 2,
//   },
//   targetIconBox: {
//     backgroundColor: '#EDE7FF',
//     padding: rs(7, 10),
//     borderRadius: 10,
//     marginRight: 10,
//   },
//   targetInfo: { flex: 1 },
//   targetLabel: { fontSize: rs(9, 11), color: '#999' },
//   targetCoords: {
//     fontSize: rs(12, 14),
//     fontWeight: 'bold',
//     color: '#1A1A2E',
//     minWidth: 0,
//   },
//   targetName: { fontSize: rs(10, 12), color: '#6C63FF', marginTop: 1 },

//   // Error
//   errorBox: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#FFE5E5',
//     marginHorizontal: 12,
//     marginBottom: 4,
//     padding: rs(7, 10),
//     borderRadius: 8,
//     gap: 6,
//   },
//   errorText: { color: '#CC0000', fontSize: rs(10, 12), flex: 1 },

//   // Compass area — takes remaining space
//   compassArea: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#1A1A2E',
//     marginHorizontal: 12,
//     borderRadius: 16,
//     marginBottom: 8,
//     minHeight: COMPASS_SIZE + 40,
//   },
//   compassCircle: {
//     width: COMPASS_SIZE,
//     height: COMPASS_SIZE,
//     borderRadius: COMPASS_SIZE / 2,
//     borderWidth: 2,
//     borderColor: 'rgba(255,255,255,0.3)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     position: 'absolute',
//   },
//   compassLabel: {
//     position: 'absolute',
//     color: '#fff',
//     fontWeight: 'bold',
//     fontSize: rs(12, 16),
//   },
//   labelN: { top: 8,  color: '#FF5252' },
//   labelS: { bottom: 8 },
//   labelE: { right: 8 },
//   labelW: { left: 8 },
//   tick: { position: 'absolute', width: 2 },
//   arrowContainer: {
//     position: 'absolute',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   degreeText: {
//     position: 'absolute',
//     bottom: rs(12, 20),
//     fontSize: rs(14, 18),
//     fontWeight: 'bold',
//     color: 'rgba(255,255,255,0.7)',
//   },

//   // Info row
//   infoBox: {
//     backgroundColor: '#fff',
//     marginHorizontal: 12,
//     borderRadius: 12,
//     paddingVertical: rs(10, 14),
//     paddingHorizontal: 16,
//     flexDirection: 'row',
//     elevation: 2,
//     marginBottom: 8,
//   },
//   infoItem: { flex: 1, alignItems: 'center', gap: rs(2, 4) },
//   infoIcon: { padding: rs(6, 8), borderRadius: 20 },
//   infoValue: {
//     fontSize: rs(14, 18),
//     fontWeight: 'bold',
//     color: '#1A1A2E',
//     minWidth: 0,
//   },
//   infoLabel: {
//     fontSize: rs(9, 11),
//     color: '#999',
//     textTransform: 'uppercase',
//   },
//   divider: { width: 1, backgroundColor: '#F0F0F0', marginVertical: 4 },

//   // Bottom bar
//   bottomBox: {
//     marginHorizontal: 12,
//     marginBottom: rs(10, 16),
//     borderRadius: 12,
//     paddingVertical: rs(10, 14),
//     paddingHorizontal: rs(12, 16),
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },
//   bottomLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: rs(8, 12),
//     flex: 1,
//   },
//   bottomTextBox: { flex: 1 },
//   bottomTitle: {
//     fontSize: rs(12, 15),
//     fontWeight: 'bold',
//     color: '#fff',
//   },
//   bottomSubtitle: {
//     fontSize: rs(9, 11),
//     color: 'rgba(255,255,255,0.7)',
//     marginTop: 2,
//   },
//   etaBox: { alignItems: 'center', marginLeft: 8 },
//   etaLabel: {
//     fontSize: rs(9, 10),
//     color: 'rgba(255,255,255,0.6)',
//     textTransform: 'uppercase',
//   },
//   etaValue: {
//     fontSize: rs(16, 20),
//     fontWeight: 'bold',
//     color: '#fff',
//   },
// });

// export default CompassScreen;