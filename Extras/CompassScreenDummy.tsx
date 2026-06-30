import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import MapView, { Marker, UrlTile, PROVIDER_DEFAULT } from 'react-native-maps';

const TARGET_LAT = 33.6844;
const TARGET_LNG = 73.0479;

const CompassScreen = () => {
    return (
        <SafeAreaView style={styles.container}>

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Direction to Target</Text>
            </View>

            {/* Map Background */}
            <View style={styles.mapContainer}>
                
                    <MapView
                    provider={PROVIDER_DEFAULT}
                    style={StyleSheet.absoluteFill}
                    initialRegion={{
                        latitude: TARGET_LAT,
                        longitude: TARGET_LNG,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                    }}
                >
                    <UrlTile
                        urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                        maximumZ={19}
                    />

                    <Marker
                        coordinate={{
                            latitude: TARGET_LAT,
                            longitude: TARGET_LNG,
                        }}
                    />
                </MapView>
            </View>

        </SafeAreaView>
    );
};

export default CompassScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7F8FC',
    },

    header: {
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFF',
        elevation: 3,
    },

    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#111827',
    },

    mapContainer: {
        flex: 1,
    },
});