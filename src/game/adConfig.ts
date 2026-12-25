// ZYNTRA PUZZLES — Official Google AdMob Production Configuration
// Uses strictly Production App ID and Ad Unit IDs (Test Mode disabled).

export const ADMOB_PRODUCTION_IDS = {
  appId: 'ca-app-pub-4204776616662779~8794966220',
  interstitial: 'ca-app-pub-4204776616662779/2673635767',
  rewarded: 'ca-app-pub-4204776616662779/2368540123',
  banner: 'ca-app-pub-4204776616662779/5186275152',
} as const;

export const ACTIVE_ADMOB_IDS = ADMOB_PRODUCTION_IDS;

export const AD_SETTINGS = {
  adsEnabled: true,
  testMode: false,
  admobAppId: ACTIVE_ADMOB_IDS.appId,
  interstitialAdUnitId: ACTIVE_ADMOB_IDS.interstitial,
  rewardedAdUnitId: ACTIVE_ADMOB_IDS.rewarded,
  bannerAdUnitId: ACTIVE_ADMOB_IDS.banner,
  // Show an interstitial ad break automatically after every 3 to 4 completed games
  interstitialMinGames: 3,
  interstitialMaxGames: 4,
  // Official Rewarded Ad payout
  coinsPerBannerAd: 30,
  coinsPerRewardedAd: 30,
} as const;

// Typed bridge interface exposed by Android MainActivity WebView (ZyntraAdsBridge.kt)
export interface ZyntraNativeAdsBridge {
  isAvailable?: () => boolean;
  showRewardedAd?: (placement: string, callbackId: string) => void;
  showInterstitialAd?: (placement: string) => void;
  loadNativeAd?: (slotId: string) => string; // returns JSON string of ad assets or ""
  requestConsent?: () => void;
}

declare global {
  interface Window {
    ZyntraNativeAds?: ZyntraNativeAdsBridge;
    __zyntraRewardCallback?: (callbackId: string, rewarded: boolean) => void;
  }
}

export function hasNativeAdMobBridge(): boolean {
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
