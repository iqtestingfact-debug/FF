package com.zyntrapuzzles.company.data

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Monitors real-time device internet connectivity via Android's native ConnectivityManager.
 * Requires android.permission.ACCESS_NETWORK_STATE (already declared in AndroidManifest.xml).
 * Compatible with minSdk = 24 (Android 7.0+).
 */
class NetworkMonitor(context: Context) {
    private val appContext = context.applicationContext
    private val cm = appContext.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager

    private val _isOnline = MutableStateFlow(checkNow())
    val isOnline: StateFlow<Boolean> = _isOnline.asStateFlow()

    private var registered = false

    private val callback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
            val manager = cm
            val caps = manager?.getNetworkCapabilities(network)
            val directConnected = caps != null &&
                caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
                (
                    caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
                        caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ||
                        caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) ||
                        caps.hasTransport(NetworkCapabilities.TRANSPORT_VPN) ||
                        caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
                    )
            val connected = directConnected || checkNow()
            _isOnline.value = connected
            AdManager.setOnline(connected)
        }

        override fun onLost(network: Network) {
            updateState()
        }

        override fun onCapabilitiesChanged(network: Network, networkCapabilities: NetworkCapabilities) {
            val hasTransport = networkCapabilities.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
                networkCapabilities.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ||
                networkCapabilities.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) ||
                networkCapabilities.hasTransport(NetworkCapabilities.TRANSPORT_VPN)
            val connected = networkCapabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
                (hasTransport || networkCapabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED))
            _isOnline.value = connected
            AdManager.setOnline(connected)
        }

        override fun onUnavailable() {
            _isOnline.value = false
            AdManager.setOnline(false)
        }
    }

    init {
        AdManager.setOnline(_isOnline.value)
        register()
    }

    private fun register() {
        val manager = cm ?: return
        if (registered) return
        runCatching {
            manager.registerDefaultNetworkCallback(callback)
            registered = true
        }
    }

    private fun updateState() {
        val now = checkNow()
        _isOnline.value = now
        AdManager.setOnline(now)
    }

    fun checkNow(): Boolean {
        val manager = cm ?: return false
        return runCatching {
            val network = manager.activeNetwork ?: return false
            val caps = manager.getNetworkCapabilities(network) ?: return false
            val hasInternet = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            val hasTransport = caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
                caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ||
                caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) ||
                caps.hasTransport(NetworkCapabilities.TRANSPORT_VPN)
            hasInternet && hasTransport
        }.getOrDefault(false)
    }

    fun refresh(): Boolean {
        val now = checkNow()
        _isOnline.value = now
        AdManager.setOnline(now)
        return now
    }

    fun stop() {
        if (!registered) return
        runCatching {
            cm?.unregisterNetworkCallback(callback)
        }
        registered = false
    }
}
