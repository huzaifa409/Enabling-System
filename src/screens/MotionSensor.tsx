import React, { useEffect, useRef } from 'react';
import {
    View,
    StyleSheet,
    Animated,
    Dimensions,
    NativeEventEmitter,
    NativeModules,
    Text,
    TouchableOpacity,
    useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';

const { MotionSensorModule } = NativeModules;
const sensorEmitter = new NativeEventEmitter(MotionSensorModule);

const BALL_SIZE = 60;
const HEADER_COLOR = '#0c0c45';

const MotionSensorScreen = () => {
    const navigation = useNavigation();
    const { width } = useWindowDimensions();
    const scale = (size: number) => (width / 375) * size;

    const ballX = useRef(new Animated.Value(0)).current;
    const ballY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        MotionSensorModule.startSensor();

        let smoothX = 0;
        let smoothY = 0;
        const SMOOTHING = 0.15;

        const subscription = sensorEmitter.addListener(
            'onSensorData',
            (data: { x: number; y: number }) => {

                const { width, height } = Dimensions.get('window');

                const MAX_X = width / 2 - BALL_SIZE / 2;
                const MAX_Y = height / 2 - BALL_SIZE / 2;

                const normX = Math.max(-1, Math.min(1, -data.x / 9.8));
                const normY = Math.max(-1, Math.min(1, data.y / 9.8));

                smoothX = smoothX + SMOOTHING * (normX * MAX_X - smoothX);
                smoothY = smoothY + SMOOTHING * (normY * MAX_Y - smoothY);

                ballX.setValue(smoothX);
                ballY.setValue(smoothY);
            }
        );

        return () => {
            subscription.remove();
            MotionSensorModule.stopSensor();
        };
    }, []);

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>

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
                        Motion Sensor
                    </Text>
                    <Text style={[styles.headerSub, { fontSize: scale(13) }]} numberOfLines={1}>
                        Tilt your phone to move the ball
                    </Text>
                </View>

                <View style={styles.headerRightContainer} />
            </View>

            {/* ───── SENSOR UI ───── */}
            <View style={styles.containerBody}>

                <View style={styles.horizontalLine} />
                <View style={styles.verticalLine} />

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
                />

            </View>

        </SafeAreaView>
    );
};

export default MotionSensorScreen;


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

    // ───── BODY ─────
    containerBody: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    horizontalLine: {
        position: 'absolute',
        width: '100%',
        height: 1,
        backgroundColor: '#E0E0E0',
    },

    verticalLine: {
        position: 'absolute',
        width: 1,
        height: '100%',
        backgroundColor: '#E0E0E0',
    },

    ball: {
        width: BALL_SIZE,
        height: BALL_SIZE,
        borderRadius: BALL_SIZE / 2,
        backgroundColor: '#6C63FF',
        elevation: 6,
        shadowColor: '#6C63FF',
        shadowOpacity: 0.4,
        shadowRadius: 8,
    },
});