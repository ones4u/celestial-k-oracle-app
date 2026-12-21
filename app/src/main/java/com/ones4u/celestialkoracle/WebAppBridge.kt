package com.ones4u.celestialkoracle

import android.webkit.JavascriptInterface
import android.webkit.WebView
import org.json.JSONObject

/**
 * JavaScript bridge exposed to the bundled web app as `window.CKOAndroid`.
 * Only three small, ad-related calls cross the boundary; every reading is
 * calculated locally inside the WebView.
 */
class WebAppBridge(
    private val activity: MainActivity,
    private val adManager: AdManager,
    private val webView: WebView
) {

    /** Lets the web app know it is running inside the Android shell. */
    @JavascriptInterface
    fun isNative(): String = "1"

    /** feature: "extra_card" (4th Outcome tarot card) or "deep_saju" (Deep K-Saju reading). */
    @JavascriptInterface
    fun showRewarded(feature: String) {
        activity.runOnUiThread {
            adManager.showRewarded { earned, reason ->
                deliverReward(feature, earned, reason)
            }
        }
    }

    /** Called after a reading completes; AdManager decides whether an interstitial is due. */
    @JavascriptInterface
    fun readingCompleted(stage: String) {
        activity.runOnUiThread { adManager.onReadingCompleted() }
    }

    /** Light haptic tick when a card is drawn. */
    @JavascriptInterface
    fun haptic() {
        activity.runOnUiThread { activity.hapticTap() }
    }

    private fun deliverReward(feature: String, earned: Boolean, reason: String) {
        val js = "window.CKO && window.CKO.onReward(" +
            "${JSONObject.quote(feature)}, $earned, ${JSONObject.quote(reason)})"
        webView.post { webView.evaluateJavascript(js, null) }
    }
}
