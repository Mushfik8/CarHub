package com.carbrowser.auto

import android.content.Intent
import androidx.car.app.CarAppService
import androidx.car.app.Session
import androidx.car.app.validation.HostValidator

/**
 * CarBrowserService - Android Auto entry point
 * This is the main service that Android Auto discovers and connects to.
 */
class CarBrowserService : CarAppService() {

    override fun createHostValidator(): HostValidator {
        // Allow all hosts for development/sideloading
        // In production, you'd validate specific hosts
        return HostValidator.ALLOW_ALL_HOSTS_VALIDATOR
    }

    override fun onCreateSession(): Session {
        return BrowserSession()
    }
}
