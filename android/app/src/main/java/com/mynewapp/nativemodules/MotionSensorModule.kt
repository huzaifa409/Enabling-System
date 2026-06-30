package com.mynewapp.nativemodules

import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule

class MotionSensorModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), SensorEventListener {

    private val sensorManager: SensorManager = reactContext.getSystemService(android.content.Context.SENSOR_SERVICE) as SensorManager

    private val  accelerometer: Sensor? = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)


    override fun getName(): String = "MotionSensorModule"


    @ReactMethod
    fun startSensor()
    {
        accelerometer?.let{
            sensorManager.registerListener(
                this,
                it,
                SensorManager.SENSOR_DELAY_GAME
            )
        }
    }


    @ReactMethod
    fun stopSensor()
    {
        sensorManager.unregisterListener(this)
    }


    override fun onSensorChanged(event: SensorEvent?)
    {
        event?.let {
            if(it.sensor.type== Sensor.TYPE_ACCELEROMETER)
            {
                val x = it.values[0]
                val y = it.values[1]


                val params=Arguments.createMap()
                params.putDouble("x", x.toDouble())
                params.putDouble("y", y.toDouble())

                reactContext
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                    .emit("onSensorData", params)
            }
        }
    }


    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int)
    {}



    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Double) {}
}




