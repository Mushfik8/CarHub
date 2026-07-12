package com.carbrowser.bridge

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise
import com.facebook.react.modules.core.DeviceEventManagerModule

class AutoBridgeModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    private var isConnected = false

    override fun getName(): String {
        return "AutoBridgeModule"
    }

    @ReactMethod
    fun isConnected(promise: Promise) {
        promise.resolve(isConnected)
    }

    @ReactMethod
    fun updateSearchResults(resultsJson: String, promise: Promise) {
        // In a real app, this would pass the results to the Android Auto Service
        // For example, by sending a local broadcast or updating a singleton store
        promise.resolve(null)
    }

    @ReactMethod
    fun updateBookmarks(bookmarksJson: String, promise: Promise) {
        // Pass bookmarks to Android Auto Service
        promise.resolve(null)
    }

    // Call this method from Android Auto when a search is initiated
    fun sendSearchQueryToJS(query: String) {
        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit("onCarSearchQuery", mapOf("query" to query))
    }

    // Call this method from Android Auto when a bookmark is tapped
    fun sendBookmarkTapToJS(bookmarkId: String) {
        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit("onCarBookmarkTap", mapOf("bookmarkId" to bookmarkId))
    }
}
