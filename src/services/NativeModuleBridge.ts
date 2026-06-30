import { NativeModules, NativeEventEmitter } from 'react-native';

const { DeviceInfoModule, MotionSensorModule, CompassModule } = NativeModules;

// ─── Null check — module exist karta hai? ────────────────────
if (!DeviceInfoModule) {
  console.warn('DeviceInfoModule not found — rebuild app');
}
if (!MotionSensorModule) {
  console.warn('MotionSensorModule not found — rebuild app');
}
if (!CompassModule) {
  console.warn('CompassModule not found — rebuild app');
}

// ─── Emitters —  Create If Module  Exists
const motionSensorEmitter = MotionSensorModule
  ? new NativeEventEmitter(MotionSensorModule)
  : null;

const compassEmitter = CompassModule
  ? new NativeEventEmitter(CompassModule)
  : null;


type StorageInfo = {
  total: number;
  used: number;
  available: number;
};

type DeviceInfo = {
  brand: string;
  model: string;
  androidVersion: string;
  manufacturer: string;
  device: string;
  sdkVersion: number;
};

type SensorData = {
  x: number;
  y: number;
};

export type CompassData = {
  degree: number;
  bearing: number;
  arrowAngle: number;
  distanceMeters: number;
  distanceKm: number;
  isOnTrack: boolean;
  timeMinutes: number;
  timeSeconds: number
  cardinal: string;

  locationAvailable: boolean;
};

type CompassError = {
  error: string;
};

// ─── DEVICE INFO ─────────────────────────────────────────────

export const getBatteryLevel = (): Promise<number> => {
  if (!DeviceInfoModule) return Promise.reject('DeviceInfoModule not available');
  return DeviceInfoModule.getBatteryLevel();
};

export const isWifiConnected = (): Promise<boolean> => {
  if (!DeviceInfoModule) return Promise.reject('DeviceInfoModule not available');
  return DeviceInfoModule.isWifiConnected();
};

export const getStorageInfo = (): Promise<StorageInfo> => {
  if (!DeviceInfoModule) return Promise.reject('DeviceInfoModule not available');
  return DeviceInfoModule.getStorageInfo();
};

export const getDeviceInfo = (): Promise<DeviceInfo> => {
  if (!DeviceInfoModule) return Promise.reject('DeviceInfoModule not available');
  return DeviceInfoModule.getDeviceInfo();
};

// ─── MOTION SENSOR ───────────────────────────────────────────

export const startMotionSensor = (): void => {
     console.log('=== startCompass called ==='); 
  if (!MotionSensorModule) {
    // console.warn('MotionSensorModule not available');
     console.log('=== CompassModule is NULL ===');
    return;
  }
  console.log(' CompassModule exists, calling startCompass ');
  MotionSensorModule.startSensor();
};

export const stopMotionSensor = (): void => {
  if (!MotionSensorModule) return;
  MotionSensorModule.stopSensor();
};

export const subscribeToSensorData = (callback: (data: SensorData) => void) => {
  if (!motionSensorEmitter) {
   
    console.warn('MotionSensor emitter not available');
    return { remove: () => {} };
  }
  return motionSensorEmitter.addListener('onSensorData', callback);
};

// ─── COMPASS ─────────────────────────────────────────────────

export const startCompass = (): void => {
  if (!CompassModule) {
    console.warn('CompassModule not available');
    return;
  }
  CompassModule.startCompass();
};

export const stopCompass = (): void => {
  if (!CompassModule) return;
  CompassModule.stopCompass();
};

export const subscribeToCompassData = (callback: (data: CompassData) => void) => {
  if (!compassEmitter) {
   
    console.warn('Compass emitter not available');
    return { remove: () => {} };
  }
  return compassEmitter.addListener('onCompassData', callback);
};

export const subscribeToCompassError = (callback: (error: CompassError) => void) => {
  if (!compassEmitter) {
    return { remove: () => {} };
  }
  return compassEmitter.addListener('onCompassError', callback);
};