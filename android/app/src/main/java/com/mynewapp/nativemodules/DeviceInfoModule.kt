package com.mynewapp.nativemodules

import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.BatteryManager
import android.os.Environment
import android.os.StatFs
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableNativeMap

class DeviceInfoModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "DeviceInfoModule"

    @ReactMethod
    fun getBatteryLevel(promise: Promise) {
        try {
            val intentFilter = IntentFilter(Intent.ACTION_BATTERY_CHANGED)
            val batteryStatus = reactContext.registerReceiver(null, intentFilter)
            val level = batteryStatus?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
            val scale = batteryStatus?.getIntExtra(BatteryManager.EXTRA_SCALE, -1) ?: -1
            val batteryPct = if (level != -1 && scale != -1) {
                (level.toFloat() / scale.toFloat() * 100).toInt()
            } else { -1 }
            promise.resolve(batteryPct)
        } catch (e: Exception) {
            promise.reject("BATTERY_ERROR", e.message)
        }
    }

    @ReactMethod
    fun isWifiConnected(promise: Promise) {
        try {
            val connectivityManager =
                reactContext.getSystemService(Context.CONNECTIVITY_SERVICE)
                        as ConnectivityManager
            val network = connectivityManager.activeNetwork
            val capabilities = connectivityManager.getNetworkCapabilities(network)
            val isWifi = capabilities?.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) == true
            promise.resolve(isWifi)
        } catch (e: Exception) {
            promise.reject("WIFI_ERROR", e.message)
        }
    }

    @ReactMethod
    fun getStorageInfo(promise: Promise) {
        try {
            val path = Environment.getDataDirectory()
            val stat = StatFs(path.path)
            val blockSize = stat.blockSizeLong
            val totalBlocks = stat.blockCountLong
            val availableBlocks = stat.availableBlocksLong
            val totalGB = (totalBlocks * blockSize) / (1024.0 * 1024.0 * 1024.0)
            val availableGB = (availableBlocks * blockSize) / (1024.0 * 1024.0 * 1024.0)
            val usedGB = totalGB - availableGB
            val map = WritableNativeMap()
            map.putDouble("total", Math.round(totalGB * 10.0) / 10.0)
            map.putDouble("used", Math.round(usedGB * 10.0) / 10.0)
            map.putDouble("available", Math.round(availableGB * 10.0) / 10.0)
            promise.resolve(map)
        } catch (e: Exception) {
            promise.reject("STORAGE_ERROR", e.message)
        }
    }

    @ReactMethod
    fun getDeviceInfo(promise: Promise) {
        try {
            val map = WritableNativeMap()
            map.putString("brand", android.os.Build.BRAND)
            map.putString("model", android.os.Build.MODEL)
            map.putString("androidVersion", android.os.Build.VERSION.RELEASE)
            map.putString("manufacturer", android.os.Build.MANUFACTURER)
            map.putString("device", android.os.Build.DEVICE)
            map.putInt("sdkVersion", android.os.Build.VERSION.SDK_INT)
            promise.resolve(map)
        } catch (e: Exception) {
            promise.reject("DEVICE_INFO_ERROR", e.message)
        }
    }
}