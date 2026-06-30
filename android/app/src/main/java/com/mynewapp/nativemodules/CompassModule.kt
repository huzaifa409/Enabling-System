package com.mynewapp.nativemodules

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.location.Location
import android.os.Looper
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.google.android.gms.location.FusedLocationProviderClient
import com.google.android.gms.location.LocationCallback
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationResult
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority

class CompassModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), SensorEventListener {


    private val sensorManager: SensorManager =
        reactContext.getSystemService(Context.SENSOR_SERVICE) as SensorManager

    private val accelerometer: Sensor? =
        sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)

    private val magnetometer: Sensor? =
        sensorManager.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD)


    private var gravity = FloatArray(3)
    private var geomagnetic = FloatArray(3)


    private val fusedLocationClient: FusedLocationProviderClient =
        LocationServices.getFusedLocationProviderClient(reactContext)

    private var currentLocation: Location? = null



    private val targetLat = 33.63602188255689
    private val targetLng = 73.07432848348849

    private var currentDegree = 0f

    override fun getName(): String = "CompassModule"


    @ReactMethod
    fun startCompass() {
        try {
            val permissionStatus = androidx.core.content.ContextCompat.checkSelfPermission(
                reactContext,
                android.Manifest.permission.ACCESS_FINE_LOCATION
            )

            if (permissionStatus == android.content.pm.PackageManager.PERMISSION_GRANTED) {
                android.util.Log.d("CompassModule", " Permission GRANTED")
            } else {
                android.util.Log.d("CompassModule", " Permission DENIED")
                emitError("Permission denied")
                return
            }

            fusedLocationClient.lastLocation.addOnSuccessListener { location ->
                if (location != null) {
                    android.util.Log.d("CompassModule", " Last Location: ${location.latitude}, ${location.longitude}")
                    currentLocation = location
                } else {
                    android.util.Log.d("CompassModule", " Last Location: null — requesting updates")
                }
            }


            startLocationUpdates()

            accelerometer?.let { sensorManager.registerListener(this, it, SensorManager.SENSOR_DELAY_UI) }
            magnetometer?.let { sensorManager.registerListener(this, it, SensorManager.SENSOR_DELAY_UI) }

            android.util.Log.d("CompassModule", " Compass started successfully")

        } catch (e: Exception) {
            android.util.Log.e("CompassModule", " startCompass failed: ${e.message}")
            emitError("Failed to start compass: ${e.message}")
        }
    }


    @ReactMethod
    fun stopCompass() {
        try {
            sensorManager.unregisterListener(this)
            fusedLocationClient.removeLocationUpdates(locationCallback)
        } catch (e: Exception) {
            emitError("Failed to stop compass: ${e.message}")
        }
    }


    private val locationCallback = object : LocationCallback() {
        override fun onLocationResult(result: LocationResult) {
            try {

                currentLocation = result.lastLocation

                sendCompassData()
            } catch (e: Exception) {
                emitError("Location update failed: ${e.message}")
            }
        }
    }

    @androidx.annotation.RequiresPermission(
        allOf = [
            android.Manifest.permission.ACCESS_FINE_LOCATION,
            android.Manifest.permission.ACCESS_COARSE_LOCATION
        ]
    )
    private fun startLocationUpdates() {
        try {

            if (androidx.core.content.ContextCompat.checkSelfPermission(
                    reactContext,
                    android.Manifest.permission.ACCESS_FINE_LOCATION
                ) != android.content.pm.PackageManager.PERMISSION_GRANTED
            ) {
                emitError("Location permission not granted — please allow in app settings")
                return
            }

            val locationRequest = LocationRequest.Builder(
                Priority.PRIORITY_HIGH_ACCURACY, 2000L
            ).build()

            fusedLocationClient.requestLocationUpdates(
                locationRequest,
                locationCallback,
                Looper.getMainLooper()
            )
        } catch (e: SecurityException) {
            emitError("Location permission not granted: ${e.message}")
        } catch (e: Exception) {
            emitError("Failed to start location updates: ${e.message}")
        }
    }


    override fun onSensorChanged(event: SensorEvent?) {
        try {
            event?.let {
                when (it.sensor.type) {
                    Sensor.TYPE_ACCELEROMETER -> gravity = it.values.clone()
                    Sensor.TYPE_MAGNETIC_FIELD -> geomagnetic = it.values.clone()
                }

                if (gravity.isNotEmpty() && geomagnetic.isNotEmpty()) {
                    calculateAndSend()
                }
            }
        } catch (e: Exception) {
            emitError("Sensor reading failed: ${e.message}")
        }
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}


    private fun calculateAndSend() {
        try {
            val rotationMatrix = FloatArray(9)
            val inclinationMatrix = FloatArray(9)

            val success = SensorManager.getRotationMatrix(
                rotationMatrix, inclinationMatrix, gravity, geomagnetic
            )

            if (!success) {

                return
            }

            val orientation = FloatArray(3)
            SensorManager.getOrientation(rotationMatrix, orientation)


            val degree = Math.toDegrees(orientation[0].toDouble()).toFloat()

            currentDegree = (degree + 360) % 360

            sendCompassData()

        } catch (e: Exception) {
            emitError("Compass calculation failed: ${e.message}")
        }
    }


    private fun sendCompassData() {
        try {
            val params = Arguments.createMap()


            params.putDouble("degree", currentDegree.toDouble())


            val location = currentLocation
            if (location != null) {

                val bearing = location.bearingTo(
                    Location("target").apply {
                        latitude = targetLat
                        longitude = targetLng
                    }
                )


                val distanceArray = FloatArray(1)
                Location.distanceBetween(
                    location.latitude, location.longitude,
                    targetLat, targetLng,
                    distanceArray
                )
                val distanceMeters = distanceArray[0]


                val arrowAngle = (bearing - currentDegree + 360) % 360


                val isOnTrack = arrowAngle < 30 || arrowAngle > 330


                val timeSeconds = (distanceMeters / 1.4).toInt()
                val timeMinutes = timeSeconds / 60


                val cardinal = getCardinalDirection(bearing)

                params.putDouble("bearing", bearing.toDouble())
                params.putDouble("arrowAngle", arrowAngle.toDouble())
                params.putDouble("distanceMeters", distanceMeters.toDouble())
                params.putDouble("distanceKm",
                    Math.round(distanceMeters / 100.0) / 10.0)
                params.putBoolean("isOnTrack", isOnTrack)
                params.putInt("timeSeconds",timeSeconds)
                params.putInt("timeMinutes", timeMinutes)
                params.putString("cardinal", cardinal)
                params.putBoolean("locationAvailable", true)

            } else {

                params.putDouble("bearing", 0.0)
                params.putDouble("arrowAngle", 0.0)
                params.putDouble("distanceMeters", 0.0)
                params.putDouble("distanceKm", 0.0)
                params.putBoolean("isOnTrack", false)
                params.putInt("timeMinutes", 0)
                params.putString("cardinal", "N/A")
                params.putBoolean("locationAvailable", false)
            }


            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit("onCompassData", params)

        } catch (e: Exception) {
            emitError("Failed to send compass data: ${e.message}")
        }

    }


    private fun getCardinalDirection(bearing: Float): String {
        return when {
            bearing >= 337.5 || bearing < 22.5   -> "North"
            bearing >= 22.5  && bearing < 67.5   -> "North East"
            bearing >= 67.5  && bearing < 112.5  -> "East"
            bearing >= 112.5 && bearing < 157.5  -> "South East"
            bearing >= 157.5 && bearing < 202.5  -> "South"
            bearing >= 202.5 && bearing < 247.5  -> "South West"
            bearing >= 247.5 && bearing < 292.5  -> "West"
            bearing >= 292.5 && bearing < 337.5  -> "North West"
            else                                  -> "N/A"
        }
    }


    private fun emitError(message: String) {
        try {
            val params = Arguments.createMap()
            params.putString("error", message)
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit("onCompassError", params)
        } catch (e: Exception) {

            android.util.Log.e("CompassModule", "Fatal error: ${e.message}")
        }
    }


    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Double) {}
}