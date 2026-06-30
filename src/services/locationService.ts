import Geolocation from 'react-native-geolocation-service';
import { PermissionsAndroid, Platform } from 'react-native';

class LocationService {
  private watchId: number | null = null;

  async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
      ]);

      return (
        granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED ||
        granted[PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED
      );
    }
    return true;
  }

  startWatching(
    onLocation: (lat: number, lng: number) => void,
    onError?: (error: string) => void
  ): void {
    this.watchId = Geolocation.watchPosition(
      (pos) => {
        console.log(' Watch location:', pos.coords);
        onLocation(pos.coords.latitude, pos.coords.longitude);
      },
      (error) => {
        console.log(' Watch error:', error.code, error.message);
        onError?.(error.message);
      },
      {
        enableHighAccuracy: true,
        distanceFilter: 5,
        interval: 5000,
        fastestInterval: 3000,
        forceRequestLocation: true,
        showLocationDialog: true,
      }
    );
    console.log(' WatchId:', this.watchId);
  }

  stopWatching(): void {
    if (this.watchId !== null) {
      Geolocation.clearWatch(this.watchId);
      this.watchId = null;
      console.log(' Location watching stopped');
    }
  }
}

export default new LocationService();