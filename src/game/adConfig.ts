// ZYNTRA PUZZLES — Start.io Production Advertising Configuration
// Real active Android App ID from Start.io Portal -> My Applications (138058812 is the Publisher Account ID).
// Test mode is strictly DISABLED for production builds.

export const STARTIO_PRODUCTION_CONFIG = {
  appId: '211245992',
  publisherId: '138058812',
  returnAdsEnabled: false,
} as const;

export const AD_SETTINGS = {
  adsEnabled: true,
  testMode: false,
  startIoAppId: STARTIO_PRODUCTION_CONFIG.appId,
  // Show an interstitial ad break automatically after every 3 to 4 completed games
  interstitialMinGames: 3,
  interstitialMaxGames: 4,
  // Official Rewarded Ad payout
  coinsPerBannerAd: 30,
  coinsPerRewardedAd: 30,
} as const;

// Typed bridge interface exposed when wrapped in a native Android shell (unused in standalone Kotlin/Compose APK)
export interface ZyntraNativeAdsBridge {
  isAvailable?: () => boolean;
  showRewardedAd?: (placement: string, callbackId: string) => void;
  showInterstitialAd?: (placement: string) => void;
  loadNativeAd?: (slotId: string) => string;
  requestConsent?: () => void;
}

declare global {
  interface Window {
    ZyntraNativeAds?: ZyntraNativeAdsBridge;
    __zyntraRewardCallback?: (callbackId: string, rewarded: boolean) => void;
  }
}

export function hasNativeAdBridge(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.ZyntraNativeAds && typeof window.ZyntraNativeAds.showRewardedAd === 'function');
}

export function showNativeInterstitial(placement: string): boolean {
  if (typeof window === 'undefined') return false;
  if (window.ZyntraNativeAds?.showInterstitialAd) {
    try {
      window.ZyntraNativeAds.showInterstitialAd(placement);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function showNativeRewarded(
  placement: string,
  onResult: (rewarded: boolean) => void
): boolean {
  if (typeof window === 'undefined' || !window.ZyntraNativeAds?.showRewardedAd) {
    return false;
  }
  const callbackId = `rw_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const prev = window.__zyntraRewardCallback;
  window.__zyntraRewardCallback = (id: string, rewarded: boolean) => {
    if (id === callbackId) {
      window.__zyntraRewardCallback = prev;
      onResult(Boolean(rewarded));
    } else if (prev) {
      prev(id, rewarded);
    }
  };
  try {
    window.ZyntraNativeAds.showRewardedAd(placement, callbackId);
    return true;
  } catch {
    window.__zyntraRewardCallback = prev;
    return false;
  }
}
