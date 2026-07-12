package com.carbrowser.auto

import android.content.Intent
import android.content.res.Configuration
import androidx.car.app.Screen
import androidx.car.app.Session
import androidx.car.app.SessionInfo

/**
 * BrowserSession - Manages the Android Auto session lifecycle.
 * When the phone connects to Android Auto, this session is created
 * and the MainCarScreen is shown on the car display.
 */
class BrowserSession : Session() {

    override fun onCreateScreen(intent: Intent): Screen {
        return MainCarScreen(carContext)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        // Handle deep links or intents from the phone app
        val url = intent.dataString
        if (!url.isNullOrEmpty()) {
            // Push a WebView screen with the URL
            val screen = WebViewCarScreen(carContext, url)
            // We can't push directly here, but we can use lifecycle
        }
    }

    override fun onCarConfigurationChanged(newConfiguration: Configuration) {
        super.onCarConfigurationChanged(newConfiguration)
    }
}
