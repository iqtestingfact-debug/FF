package com.zyntrapuzzles.company.data

import android.app.Activity
import android.content.Context
import android.os.Handler
import android.os.Looper
import com.startapp.sdk.adsbase.Ad
import com.startapp.sdk.adsbase.StartAppAd
import com.startapp.sdk.adsbase.StartAppSDK
import com.startapp.sdk.adsbase.adlisteners.AdDisplayListener
import com.startapp.sdk.adsbase.adlisteners.AdEventListener
import com.zyntrapuzzles.company.BuildConfig
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

import java.util.concurrent.atomic.AtomicBoolean

/**
 * Production Start.io (StartApp) AdManager for Zyntra Puzzles.
 * - Uses BuildConfig.STARTIO_APP_ID (active Android App ID 211245992 from Start.io portal).
 * - Publisher Account ID 138058812 is used ONLY in app-ads.txt, never passed to StartAppSDK.init.
 * - Test ads are strictly DISABLED (production mode).
 * - Reports honest real-time SDK & ad fill statuses with zero fake ad dialogs or fake reward payouts.
 * - Enforces atomic single-delivery reward callbacks to prevent duplicate rewards.
 */
class AdManager(private val context: Context) {
    private val appContext = context.applicationContext
    private val mainHandler = Handler(Looper.getMainLooper())
    private var rewardedAdObj: StartAppAd? = null
    private var interstitialAdObj: StartAppAd? = null
    private var isLoadingRewarded = false
    private var isLoadingInterstitial = false
    private var isShowingRewarded = false
    private var initialized = false
    private var initializing = false
    private var initStartedAtMs = 0L
    private var userConsentGranted = true
    private var rewardedRetryCount = 0
    private var interstitialRetryCount = 0
    private var rewardedLoadStartedAtMs = 0L
    private var interstitialLoadStartedAtMs = 0L

    fun updateConsent(granted: Boolean) {
        userConsentGranted = granted
        if (initialized) {
            mainHandler.post {
                runCatching {
                    StartAppSDK.setUserConsent(
                        appContext,
                        "pas",
                        System.currentTimeMillis(),
                        granted
                    )
                }
            }
        }
    }

    fun initialize(consentGranted: Boolean = userConsentGranted) {
        userConsentGranted = consentGranted
        val now = System.currentTimeMillis()
        if (initialized) return
        if (initializing && (now - initStartedAtMs) < 15_000L) return
        if (!_online.value) {
            initializing = false
            _sdkStatus.value = "Waiting for Internet"
            return
        }
        initializing = true
        initStartedAtMs = now
        _sdkStatus.value = "Initializing..."
        mainHandler.post {
            runCatching {
                runCatching { StartAppAd.disableSplash() }
                StartAppSDK.setTestAdsEnabled(false)
                StartAppSDK.initParams(appContext, BuildConfig.STARTIO_APP_ID)
                    .setReturnAdsEnabled(false)
                    .setCallback {
                        mainHandler.post {
                            if (!initialized) {
                                initializing = false
                                initialized = true
                                _sdkReady.value = true
                                _sdkStatus.value = "Active"
                                StartAppSDK.setTestAdsEnabled(false)
                                _bannerReloadTick.value = _bannerReloadTick.value + 1
                                if (_online.value) {
                                    preloadRewarded()
                                    preloadInterstitial()
                                }
                            }
                        }
                    }
                    .init()
                StartAppSDK.setTestAdsEnabled(false)
                StartAppSDK.setUserConsent(
                    appContext,
                    "pas",
                    System.currentTimeMillis(),
                    userConsentGranted
                )
                // Fallback if Start.io config callback is delayed on some networks
                mainHandler.postDelayed({
                    if (initializing && !initialized) {
                        initializing = false
                        initialized = true
                        _sdkReady.value = true
                        _sdkStatus.value = "Active"
                        StartAppSDK.setTestAdsEnabled(false)
                        _bannerReloadTick.value = _bannerReloadTick.value + 1
                        if (_online.value) {
                            preloadRewarded()
                            preloadInterstitial()
                        }
                    }
                }, 5_000L)
            }.onFailure { err ->
                initializing = false
                initialized = false
                _sdkReady.value = false
                _sdkStatus.value = "Init Failed"
                _rewardedStatus.value = "Unavailable"
                _interstitialStatus.value = "Unavailable"
                _lastError.value = err.localizedMessage ?: "Start.io initialization failed."
            }
        }
    }

    fun initializeOrRetry(consentGranted: Boolean = userConsentGranted) {
        userConsentGranted = consentGranted
        if (!_online.value) {
            _bannerStatus.value = "No Internet"
            _rewardedStatus.value = "No Internet"
            _interstitialStatus.value = "No Internet"
            return
        }
        if (!initialized) {
            initialize(consentGranted)
            return
        }
        rewardedRetryCount = 0
        interstitialRetryCount = 0
        val now = System.currentTimeMillis()
        if (isLoadingRewarded && (now - rewardedLoadStartedAtMs) > 20_000L) {
            isLoadingRewarded = false
        }
        if (isLoadingInterstitial && (now - interstitialLoadStartedAtMs) > 20_000L) {
            isLoadingInterstitial = false
        }
        _bannerReloadTick.value = _bannerReloadTick.value + 1
        preloadRewarded()
        preloadInterstitial()
    }

    fun preloadRewarded() {
        if (!initialized) {
            initialize(userConsentGranted)
            return
        }
        if (!_online.value) {
            _rewardedStatus.value = "No Internet"
            return
        }
        val now = System.currentTimeMillis()
        if (rewardedAdObj?.isReady == true) return
        if (isLoadingRewarded && (now - rewardedLoadStartedAtMs) < 25_000L) return
        isLoadingRewarded = true
        rewardedLoadStartedAtMs = now
        _rewardedStatus.value = "Loading..."

        mainHandler.post {
            runCatching {
                val ad = StartAppAd(appContext)
                ad.loadAd(StartAppAd.AdMode.REWARDED_VIDEO, object : AdEventListener {
                    override fun onReceiveAd(p0: Ad) {
                        mainHandler.post {
                            rewardedAdObj = ad
                            isLoadingRewarded = false
                            rewardedRetryCount = 0
                            _rewardedStatus.value = "Ready"
                            _lastError.value = null
                        }
                    }

                    override fun onFailedToReceiveAd(p0: Ad?) {
                        mainHandler.post {
                            rewardedAdObj = null
                            isLoadingRewarded = false
                            _rewardedStatus.value = "No Fill"
                            _lastError.value = p0?.errorMessage ?: "No ad fill from Start.io."
                            if (_online.value && initialized && rewardedRetryCount < 3) {
                                rewardedRetryCount += 1
                                val attempt = rewardedRetryCount
                                mainHandler.postDelayed({ preloadRewarded() }, attempt * 10_000L)
                            }
                        }
                    }
                })
            }.onFailure { err ->
                rewardedAdObj = null
                isLoadingRewarded = false
                _rewardedStatus.value = "Load Error"
                _lastError.value = err.localizedMessage ?: "Failed to load rewarded ad."
            }
        }
    }

    fun preloadInterstitial() {
        if (!initialized) {
            initialize(userConsentGranted)
            return
        }
        if (!_online.value) {
            _interstitialStatus.value = "No Internet"
            return
        }
        val now = System.currentTimeMillis()
        if (interstitialAdObj?.isReady == true) return
        if (isLoadingInterstitial && (now - interstitialLoadStartedAtMs) < 25_000L) return
        isLoadingInterstitial = true
        interstitialLoadStartedAtMs = now
        _interstitialStatus.value = "Loading..."

        mainHandler.post {
            runCatching {
                val ad = StartAppAd(appContext)
                ad.loadAd(StartAppAd.AdMode.AUTOMATIC, object : AdEventListener {
                    override fun onReceiveAd(p0: Ad) {
                        mainHandler.post {
                            interstitialAdObj = ad
                            isLoadingInterstitial = false
                            interstitialRetryCount = 0
                            _interstitialStatus.value = "Ready"
                        }
                    }

                    override fun onFailedToReceiveAd(p0: Ad?) {
                        mainHandler.post {
                            interstitialAdObj = null
                            isLoadingInterstitial = false
                            _interstitialStatus.value = "No Fill"
                            _lastError.value = p0?.errorMessage ?: "No interstitial ad fill."
                            if (_online.value && initialized && interstitialRetryCount < 3) {
                                interstitialRetryCount += 1
                                val attempt = interstitialRetryCount
                                mainHandler.postDelayed({ preloadInterstitial() }, attempt * 10_000L)
                            }
                        }
                    }
                })
            }.onFailure { err ->
                interstitialAdObj = null
                isLoadingInterstitial = false
                _interstitialStatus.value = "Load Error"
                _lastError.value = err.localizedMessage ?: "Failed to load interstitial ad."
            }
        }
    }

    fun showRewarded(
        activity: Activity?,
        onResult: (shown: Boolean, rewarded: Boolean, errorHint: String?) -> Unit
    ) {
        if (!_online.value) {
            _rewardedStatus.value = "No Internet"
            onResult(false, false, "Turn ON Wi-Fi or Mobile Data to load rewarded ads.")
            return
        }
        if (!initialized || !_sdkReady.value) {
            initialize(userConsentGranted)
            onResult(false, false, "Ad service is starting up. Please try again in a few seconds.")
            return
        }
        if (activity == null || activity.isFinishing) {
            onResult(false, false, "Screen not ready — please try again.")
            return
        }

        if (isShowingRewarded) {
            onResult(false, false, "An ad is already open. Please wait.")
            return
        }
        val ad = rewardedAdObj
        if (ad == null || !ad.isReady) {
            _rewardedStatus.value = if (isLoadingRewarded) "Loading..." else "Not Available"
            preloadRewarded()
            onResult(
                false,
                false,
                if (isLoadingRewarded) {
                    "Rewarded ad is still loading. Please try again in a moment."
                } else {
                    "No rewarded ad available right now. Please try again shortly."
                }
            )
            return
        }

        rewardedAdObj = null
        isShowingRewarded = true
        _rewardedStatus.value = "Showing..."
        val earned = AtomicBoolean(false)
        val delivered = AtomicBoolean(false)

        fun finishOnce(shown: Boolean, rewarded: Boolean, errorHint: String?) {
            if (!delivered.compareAndSet(false, true)) return
            isShowingRewarded = false
            onResult(shown, rewarded, errorHint)
        }

        mainHandler.post {
            runCatching {
                ad.setVideoListener {
                    earned.set(true)
                }
                val displayed = ad.showAd(object : AdDisplayListener {
                    override fun adDisplayed(p0: Ad) {}

                    override fun adNotDisplayed(p0: Ad) {
                        mainHandler.post {
                            _rewardedStatus.value = "Not Displayed"
                            preloadRewarded()
                            finishOnce(false, false, "Ad could not be displayed. Please try again later.")
                        }
                    }

                    override fun adClicked(p0: Ad) {}

                    override fun adHidden(p0: Ad) {
                        mainHandler.post {
                            _rewardedStatus.value = "Reloading..."
                            preloadRewarded()
                            finishOnce(true, earned.get(), null)
                        }
                    }
                })
                if (!displayed) {
                    _rewardedStatus.value = "Not Available"
                    preloadRewarded()
                    finishOnce(false, false, "No rewarded ad available right now. Please try again shortly.")
                }
            }.onFailure { err ->
                _rewardedStatus.value = "Load Error"
                _lastError.value = err.localizedMessage
                preloadRewarded()
                finishOnce(false, false, "Ad could not be opened. Please try again later.")
            }
        }
    }

    fun showInterstitial(activity: Activity?): Boolean {
        if (!_online.value || !initialized || !_sdkReady.value) return false
        val ad = interstitialAdObj
        if (ad == null || !ad.isReady) {
            preloadInterstitial()
            return false
        }
        if (activity == null || activity.isFinishing) return false
        interstitialAdObj = null
        _interstitialStatus.value = "Showing..."
        mainHandler.post {
            runCatching {
                val displayed = ad.showAd(object : AdDisplayListener {
                    override fun adDisplayed(p0: Ad) {}

                    override fun adNotDisplayed(p0: Ad) {
                        mainHandler.post {
                            _interstitialStatus.value = "Not Displayed"
                            preloadInterstitial()
                        }
                    }

                    override fun adClicked(p0: Ad) {}

                    override fun adHidden(p0: Ad) {
                        mainHandler.post {
                            _interstitialStatus.value = "Reloading..."
                            preloadInterstitial()
                        }
                    }
                })
                if (!displayed) {
                    _interstitialStatus.value = "Not Available"
                    preloadInterstitial()
                }
            }.onFailure {
                _interstitialStatus.value = "Load Error"
                preloadInterstitial()
            }
        }
        return true
    }

    fun clearCallbacks() {
        mainHandler.removeCallbacksAndMessages(null)
    }

    companion object {
        private val _sdkReady = MutableStateFlow(false)
        val sdkReady: StateFlow<Boolean> = _sdkReady.asStateFlow()

        private val _sdkStatus = MutableStateFlow("Idle")
        val sdkStatus: StateFlow<String> = _sdkStatus.asStateFlow()

        private val _online = MutableStateFlow(false)
        val online: StateFlow<Boolean> = _online.asStateFlow()

        private val _bannerReloadTick = MutableStateFlow(0)
        val bannerReloadTick: StateFlow<Int> = _bannerReloadTick.asStateFlow()

        private val _bannerStatus = MutableStateFlow("Idle")
        val bannerStatus: StateFlow<String> = _bannerStatus.asStateFlow()

        private val _rewardedStatus = MutableStateFlow("Not Loaded")
        val rewardedStatus: StateFlow<String> = _rewardedStatus.asStateFlow()

        private val _interstitialStatus = MutableStateFlow("Not Loaded")
        val interstitialStatus: StateFlow<String> = _interstitialStatus.asStateFlow()

        private val _lastError = MutableStateFlow<String?>(null)
        val lastError: StateFlow<String?> = _lastError.asStateFlow()

        fun setOnline(isOnline: Boolean) {
            _online.value = isOnline
            if (!isOnline) {
                _bannerStatus.value = "No Internet"
                _rewardedStatus.value = "No Internet"
                _interstitialStatus.value = "No Internet"
            }
        }

        fun setBannerStatus(status: String) {
            _bannerStatus.value = status
        }
    }
}
