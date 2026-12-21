# Keep the JavaScript bridge methods called from the bundled WebView.
-keepclassmembers class com.ones4u.celestialkoracle.WebAppBridge {
    public *;
}
# Google Mobile Ads / UMP
-keep class com.google.android.gms.ads.** { *; }
-keep class com.google.android.ump.** { *; }
