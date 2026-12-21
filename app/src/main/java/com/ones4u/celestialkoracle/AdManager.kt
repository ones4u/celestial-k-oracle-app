package com.ones4u.celestialkoracle

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdListener
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback
import com.google.android.ump.ConsentForm
import com.google.android.ump.ConsentInformation
import com.google.android.ump.ConsentRequestParameters
import com.google.android.ump.UserMessagingPlatform

/**
 * Owns every AdMob format used by Celestial K-Oracle.
 *
 *  - Banner (anchored adaptive)   : bottom of the screen, always visible once loaded
 *  - Interstitial                 : after completed readings, frequency-capped
 *  - Rewarded                     : unlocks the 4th "Outcome" tarot card and the
 *                                   Deep K-Saju reading for the day
 *
 * All IDs live in res/values/admob.xml. Nothing here needs editing at release time.
 */
class AdManager(private val activity: Activity, private val adContainer: FrameLayout) {

    private val mainHandler = Handler(Looper.getMainLooper())
    private var adsInitialized = false

    private var bannerView: AdView? = null
    private var interstitialAd: InterstitialAd? = null
    private var rewardedAd: RewardedAd? = null
    private var loadingInterstitial = false
    private var loadingRewarded = false

    // Interstitial pacing: skip the first reading, then every 2nd reading, >= 80s apart.
    private var readingEvents = 0
    private var lastInterstitialAt = 0L

    private var pendingRewardCallback: ((earned: Boolean, reason: String) -> Unit)? = null
    private var rewardEarned = false

    // ---------------------------------------------------------------- start-up

    /** UMP consent (GDPR/EEA) -> MobileAds.initialize -> preload all formats. */
    fun init() {
        val params = ConsentRequestParameters.Builder()
            .setTagForUnderAgeOfConsent(false)
            .build()
        val consentInformation: ConsentInformation =
            UserMessagingPlatform.getConsentInformation(activity)

        consentInformation.requestConsentInfoUpdate(
            activity,
            params,
            {
                ConsentForm.loadAndShowConsentFormIfRequired(activity) { formError ->
                    if (formError != null) Log.w(TAG, "Consent form: ${formError.message}")
                    if (consentInformation.canRequestAds()) {
                        startMobileAds()
                    } else {
                        Log.i(TAG, "Ads are not allowed by the user's consent choice")
                    }
                }
            },
            { requestError ->
                Log.w(TAG, "Consent update failed: ${requestError.message}")
                if (consentInformation.canRequestAds()) startMobileAds()
            }
        )
    }

    private fun startMobileAds() {
        if (adsInitialized) return
        adsInitialized = true
        MobileAds.initialize(activity) {
            mainHandler.post {
                loadBanner()
                loadInterstitial()
                loadRewarded()
            }
        }
    }

    // ----------------------------------------------------------------- banner

    private fun loadBanner() {
        if (!adsInitialized) return
        val metrics = activity.resources.displayMetrics
        val widthDp = (metrics.widthPixels / metrics.density).toInt().coerceAtLeast(320)
        val adSize = AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(activity, widthDp)

        val adView = AdView(activity)
        adView.setAdSize(adSize)
        adView.adUnitId = activity.getString(R.string.admob_banner_unit_id)
        adView.adListener = object : AdListener() {
            override fun onAdLoaded() {
                adContainer.visibility = View.VISIBLE
            }

            override fun onAdFailedToLoad(adError: LoadAdError) {
                Log.w(TAG, "Banner failed to load: ${adError.message}")
                adContainer.removeAllViews()
                adContainer.visibility = View.GONE
                bannerView = null
                mainHandler.postDelayed({ loadBanner() }, 60_000L)
            }
        }

        adContainer.removeAllViews()
        adContainer.addView(
            adView,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            )
        )
        bannerView = adView
        adView.loadAd(AdRequest.Builder().build())
    }

    // ------------------------------------------------------------ interstitial

    private fun loadInterstitial() {
        if (!adsInitialized || loadingInterstitial || interstitialAd != null) return
        loadingInterstitial = true
        InterstitialAd.load(
            activity,
            activity.getString(R.string.admob_interstitial_unit_id),
            AdRequest.Builder().build(),
            object : InterstitialAdLoadCallback() {
                override fun onAdLoaded(ad: InterstitialAd) {
                    loadingInterstitial = false
                    interstitialAd = ad
                    ad.fullScreenContentCallback = object : FullScreenContentCallback() {
                        override fun onAdDismissedFullScreenContent() {
                            interstitialAd = null
                            loadInterstitial()
                        }

                        override fun onAdFailedToShowFullScreenContent(adError: AdError) {
                            interstitialAd = null
                            loadInterstitial()
                        }
                    }
                }

                override fun onAdFailedToLoad(adError: LoadAdError) {
                    loadingInterstitial = false
                    Log.w(TAG, "Interstitial failed to load: ${adError.message}")
                    mainHandler.postDelayed({ loadInterstitial() }, 45_000L)
                }
            }
        )
    }

    /** Called by the web app each time a reading (3-card tarot or Saju) completes. */
    fun onReadingCompleted() {
        readingEvents++
        val now = System.currentTimeMillis()
        if (readingEvents < 2 || readingEvents % 2 != 0) return
        if (now - lastInterstitialAt < 80_000L) return
        val ad = interstitialAd
        if (ad == null) {
            loadInterstitial()
            return
        }
        lastInterstitialAt = now
        try {
            ad.show(activity)
        } catch (e: Exception) {
            Log.w(TAG, "Interstitial show failed", e)
        }
    }

    // ---------------------------------------------------------------- rewarded

    private fun loadRewarded() {
        if (!adsInitialized || loadingRewarded || rewardedAd != null) return
        loadingRewarded = true
        RewardedAd.load(
            activity,
            activity.getString(R.string.admob_rewarded_unit_id),
            AdRequest.Builder().build(),
            object : RewardedAdLoadCallback() {
                override fun onAdLoaded(ad: RewardedAd) {
                    loadingRewarded = false
                    rewardedAd = ad
                    ad.fullScreenContentCallback = object : FullScreenContentCallback() {
                        override fun onAdDismissedFullScreenContent() {
                            rewardedAd = null
                            loadRewarded()
                            finishReward(rewardEarned, if (rewardEarned) "rewarded" else "dismissed")
                        }

                        override fun onAdFailedToShowFullScreenContent(adError: AdError) {
                            rewardedAd = null
                            loadRewarded()
                            finishReward(false, "unavailable")
                        }
                    }
                }

                override fun onAdFailedToLoad(adError: LoadAdError) {
                    loadingRewarded = false
                    Log.w(TAG, "Rewarded failed to load: ${adError.message}")
                    mainHandler.postDelayed({ loadRewarded() }, 45_000L)
                }
            }
        )
    }

    /**
     * Shows the rewarded ad. [onResult] is called once with:
     *  - earned = true,  reason = "rewarded"    the user watched to the end
     *  - earned = false, reason = "dismissed"   closed early
     *  - earned = false, reason = "unavailable" no ad ready yet (still loading)
     */
    fun showRewarded(onResult: (earned: Boolean, reason: String) -> Unit) {
        val ad = rewardedAd
        if (ad == null) {
            loadRewarded()
            onResult(false, "unavailable")
            return
        }
        pendingRewardCallback = onResult
        rewardEarned = false
        try {
            ad.show(activity) { _ -> rewardEarned = true }
        } catch (e: Exception) {
            Log.w(TAG, "Rewarded show failed", e)
            rewardedAd = null
            loadRewarded()
            finishReward(false, "unavailable")
        }
    }

    private fun finishReward(earned: Boolean, reason: String) {
        val callback = pendingRewardCallback
        pendingRewardCallback = null
        callback?.invoke(earned, reason)
    }

    fun destroy() {
        mainHandler.removeCallbacksAndMessages(null)
        bannerView?.destroy()
        bannerView = null
        interstitialAd = null
        rewardedAd = null
    }

    companion object {
        private const val TAG = "CKO-Ads"
    }
}
