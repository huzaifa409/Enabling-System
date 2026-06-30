import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  NativeEventEmitter,
  NativeModules,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const { MotionSensorModule } = NativeModules;
const sensorEmitter = new NativeEventEmitter(MotionSensorModule);

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;
const BALL_SIZE = 60;

// Ball kitni door tak ja sakti hai screen se
const MAX_X = SCREEN_WIDTH / 2 - BALL_SIZE;
const MAX_Y = SCREEN_HEIGHT / 2 - BALL_SIZE;

const MotionSensorScreen = () => {
  // Ball ki animated position
  const ballX = useRef(new Animated.Value(0)).current;
  const ballY = useRef(new Animated.Value(0)).current;

  // Display ke liye values
  const [xValue, setXValue] = useState<number>(0);
  const [yValue, setYValue] = useState<number>(0);
  // const [isActive, setIsActive] = useState<boolean>(false);

  // const startSensor = () => {
  //   MotionSensorModule.startSensor();
  //   setIsActive(true);
  // };

  // const stopSensor = () => {
  //   MotionSensorModule.stopSensor();
  //   setIsActive(false);
  //   // Ball wapas middle mein
  //   Animated.spring(ballX, {
  //     toValue: 0,
  //     useNativeDriver: true,
  //   }).start();
  //   Animated.spring(ballY, {
  //     toValue: 0,
  //     useNativeDriver: true,
  //   }).start();
  // };

  useEffect(() => {
    // Screen open hote hi sensor automatically start
    MotionSensorModule.startSensor();

    // Kotlin se data sun rahe hain
    const subscription = sensorEmitter.addListener(
      'onSensorData',
      (data: { x: number; y: number }) => {
        // X aur Y values update karo display ke liye
        setXValue(parseFloat(data.x.toFixed(2)));
        setYValue(parseFloat(data.y.toFixed(2)));

        // Ball move karo
        // Accelerometer x = right positive, left negative
        // Lekin phone right jhukao toh ball right jaaye
        // isliye x ko negative karo
        const targetX = (-data.x / 10) * MAX_X;
        const targetY = (data.y / 10) * MAX_Y;

        // Clamp — screen se bahar nahi jayegi
        const clampedX = Math.max(-MAX_X, Math.min(MAX_X, targetX));
        const clampedY = Math.max(-MAX_Y, Math.min(MAX_Y, targetY));

        Animated.spring(ballX, {
          toValue: clampedX,
          useNativeDriver: true,
          damping: 15,
          stiffness: 100,
        }).start();

        Animated.spring(ballY, {
          toValue: clampedY,
          useNativeDriver: true,
          damping: 15,
          stiffness: 100,
        }).start();
      }
    );

    // Screen band hone pe sensor automatically stop
    return () => {
      subscription.remove();
      MotionSensorModule.stopSensor();
    };
  }, []);

  // Direction detect karo
  // const getDirection = () => {
  //   if (Math.abs(xValue) < 1 && Math.abs(yValue) < 1) return '⚪ Center';
  //   if (Math.abs(xValue) > Math.abs(yValue)) {
  //     return xValue < 0 ? '→ Right' : '← Left';
  //   } else {
  //     return yValue > 0 ? '↑ Up' : '↓ Down';
  //   }
  // };

  return (
    <View style={styles.container}>

      {/* Header */}
      {/* <View style={styles.header}>
        <Text style={styles.headerTitle}>Motion Sensor</Text>
        <Text style={styles.headerSubtitle}>Phone jhukao — ball chalegi</Text>
      </View> */}

      {/* Values Display */}
      {/* <View style={styles.valuesRow}>
        <View style={styles.valueCard}>
          <Text style={styles.valueLabel}>X Axis</Text>
          <Text style={[styles.valueNumber, { color: '#6C63FF' }]}>
            {xValue}
          </Text>
          <Text style={styles.valueHint}>Left / Right</Text>
        </View>

        <View style={styles.directionCard}>
          <Text style={styles.directionText}>{getDirection()}</Text>
        </View>

        <View style={styles.valueCard}>
          <Text style={styles.valueLabel}>Y Axis</Text>
          <Text style={[styles.valueNumber, { color: '#FF6B6B' }]}>
            {yValue}
          </Text>
          <Text style={styles.valueHint}>Up / Down</Text>
        </View>
      </View> */}

      {/* Ball Area */}
      <View style={styles.ballArea}>
        {/* Cross lines — center dikhane ke liye */}
        <View style={styles.horizontalLine} />
        <View style={styles.verticalLine} />

        {/* Ball */}
        <Animated.View
          style={[
            styles.ball,
            {
              transform: [
                { translateX: ballX },
                { translateY: ballY },
              ],
            },
          ]}
        >
          <Text style={styles.ballEmoji}>⚽</Text>
        </Animated.View>
      </View>

      {/* Start / Stop Button */}
      {/* <View style={styles.buttonRow}>
        {!isActive ? (
          <TouchableOpacity style={styles.startButton} onPress={startSensor}>
            <Icon name="play-arrow" size={24} color="#fff" />
            <Text style={styles.buttonText}>Start</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.stopButton} onPress={stopSensor}>
            <Icon name="stop" size={24} color="#fff" />
            <Text style={styles.buttonText}>Stop</Text>
          </TouchableOpacity>
        )}
      </View> */}

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#6C63FF',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 24,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#D6D3FF',
    marginTop: 4,
  },
  valuesRow: {
    flexDirection: 'row',
    padding: 16,
    gap: 10,
    alignItems: 'center',
  },
  valueCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    elevation: 2,
  },
  valueLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  valueNumber: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  valueHint: {
    fontSize: 10,
    color: '#ccc',
    marginTop: 2,
  },
  directionCard: {
    flex: 1,
    backgroundColor: '#6C63FF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    elevation: 2,
  },
  directionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  ballArea: {
    flex: 1,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    overflow: 'hidden',
  },
  horizontalLine: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  verticalLine: {
    position: 'absolute',
    width: 1,
    height: '100%',
    backgroundColor: '#F0F0F0',
  },
  ball: {
    width: BALL_SIZE,
    height: BALL_SIZE,
    borderRadius: BALL_SIZE / 2,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#6C63FF',
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  ballEmoji: {
    fontSize: 30,
  },
  buttonRow: {
    padding: 24,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 30,
    gap: 8,
    elevation: 4,
  },
  stopButton: {
    backgroundColor: '#F44336',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 30,
    gap: 8,
    elevation: 4,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default MotionSensorScreen;