package com.ones4u.celestialkoracle

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.HapticFeedbackConstants
import android.view.View
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import com.ones4u.celestialkoracle.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var adManager: AdManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)

        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.isAppearanceLightStatusBars = false
        controller.isAppearanceLightNavigationBars = false

        // targetSdk 35 draws edge-to-edge: keep content clear of system bars and the IME.
        ViewCompat.setOnApplyWindowInsetsListener(binding.root) { view, insets ->
            val bars = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
            view.setPadding(bars.left, bars.top, bars.right, maxOf(bars.bottom, ime.bottom))
            insets
        }

        adManager = AdManager(this, binding.adContainer)
        setupWebView()
        setupBottomNav()
        setupBackHandler()
        adManager.init()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
        binding.webView.apply {
            setBackgroundColor(Color.parseColor("#07060F"))
            overScrollMode = View.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true            // localStorage: language, history, daily unlocks
                databaseEnabled = true
                allowFileAccessFromFileURLs = false
                allowUniversalAccessFromFileURLs = false
                allowContentAccess = false
                textZoom = 100
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
                mediaPlaybackRequiresUserGesture = true
                cacheMode = WebSettings.LOAD_DEFAULT
            }

            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView?,
                    request: WebResourceRequest?
                ): Boolean {
                    val url = request?.url?.toString() ?: return false
                    // The whole app lives in file:///android_asset/www/ — keep it in the WebView.
                    if (url.startsWith("file:///android_asset/")) return false
                    // Anything external (mailto:, https:) opens outside the app.
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                    } catch (_: Exception) {
                        // No browser or mail app installed — ignore.
                    }
                    return true
                }
            }

            webChromeClient = WebChromeClient()
            addJavascriptInterface(WebAppBridge(this@MainActivity, adManager, this), "CKOAndroid")
            loadUrl("file:///android_asset/www/index.html")
        }
    }

    private fun setupBottomNav() {
        binding.bottomNav.setOnItemSelectedListener { item ->
            val section = when (item.itemId) {
                R.id.nav_tarot -> "tarot"
                R.id.nav_saju -> "saju"
                R.id.nav_history -> "history"
                R.id.nav_about -> "about"
                else -> "tarot"
            }
            binding.webView.evaluateJavascript(
                "window.CKO && window.CKO.go('$section')", null
            )
            true
        }
        binding.bottomNav.selectedItemId = R.id.nav_tarot
    }

    private fun setupBackHandler() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (binding.webView.canGoBack()) {
                    binding.webView.goBack()
                } else if (binding.bottomNav.selectedItemId != R.id.nav_tarot) {
                    binding.bottomNav.selectedItemId = R.id.nav_tarot
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })
    }

    fun hapticTap() {
        binding.root.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
    }

    override fun onDestroy() {
        adManager.destroy()
        super.onDestroy()
    }
}
