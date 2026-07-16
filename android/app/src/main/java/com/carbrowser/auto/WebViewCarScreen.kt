package com.carbrowser.auto

import android.annotation.SuppressLint
import android.app.Presentation
import android.content.Context
import android.graphics.Bitmap
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.os.Bundle
import android.os.SystemClock
import android.view.Display
import android.view.InputDevice
import android.view.MotionEvent
import android.view.WindowManager
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.car.app.AppManager
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.SurfaceCallback
import androidx.car.app.SurfaceContainer
import androidx.car.app.model.*
import androidx.car.app.navigation.model.NavigationTemplate
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner

@SuppressLint("UnsafeOptInUsageError")
class WebViewCarScreen(
    carContext: CarContext,
    private val initialUrl: String = "https://google.com"
) : Screen(carContext), DefaultLifecycleObserver {

    private var virtualDisplay: VirtualDisplay? = null
    private var presentation: CarPresentation? = null
    private var errorMessage: String? = null

    private val surfaceCallback = object : SurfaceCallback {
        override fun onSurfaceAvailable(surfaceContainer: SurfaceContainer) {
            val width = surfaceContainer.width
            val height = surfaceContainer.height
            val surface = surfaceContainer.surface
            
            val density = carContext.resources.configuration.densityDpi

            if (width <= 0 || height <= 0 || surface == null) return

            try {
                val displayManager = carContext.getSystemService(Context.DISPLAY_SERVICE) as DisplayManager
                virtualDisplay = displayManager.createVirtualDisplay(
                    "CarBrowserVirtualDisplay",
                    width, height, density,
                    surface,
                    DisplayManager.VIRTUAL_DISPLAY_FLAG_OWN_CONTENT_ONLY or DisplayManager.VIRTUAL_DISPLAY_FLAG_PRESENTATION
                )

                val display = virtualDisplay?.display
                if (display != null) {
                    presentation = CarPresentation(carContext.applicationContext, display, initialUrl)
                    presentation?.show()
                }
            } catch (e: Throwable) {
                errorMessage = "Display Error: ${e.message}"
                invalidate()
            }
        }

        override fun onSurfaceDestroyed(surfaceContainer: SurfaceContainer) {
            presentation?.dismiss()
            presentation = null
            virtualDisplay?.release()
            virtualDisplay = null
        }

        override fun onScroll(distanceX: Float, distanceY: Float) {
            try { presentation?.webView?.scrollBy(distanceX.toInt(), distanceY.toInt()) } catch (_: Exception) {}
        }

        override fun onFling(velocityX: Float, velocityY: Float) {
            try { presentation?.webView?.flingScroll(-velocityX.toInt(), -velocityY.toInt()) } catch (_: Exception) {}
        }

        override fun onScale(focusX: Float, focusY: Float, scaleFactor: Float) {
            try { if (scaleFactor > 1.0f) presentation?.webView?.zoomIn() else presentation?.webView?.zoomOut() } catch (_: Exception) {}
        }

        override fun onClick(x: Float, y: Float) {
            try {
                val downTime = SystemClock.uptimeMillis()
                val eventDown = MotionEvent.obtain(downTime, downTime, MotionEvent.ACTION_DOWN, x, y, 0).apply { source = InputDevice.SOURCE_TOUCHSCREEN }
                val eventUp = MotionEvent.obtain(downTime, downTime + 50, MotionEvent.ACTION_UP, x, y, 0).apply { source = InputDevice.SOURCE_TOUCHSCREEN }
                presentation?.webView?.dispatchTouchEvent(eventDown)
                presentation?.webView?.dispatchTouchEvent(eventUp)
                eventDown.recycle()
                eventUp.recycle()
            } catch (_: Exception) {}
        }
    }

    init {
        lifecycle.addObserver(this)
    }

    override fun onCreate(owner: LifecycleOwner) {
        try {
            carContext.getCarService(AppManager::class.java).setSurfaceCallback(surfaceCallback)
        } catch (e: Throwable) {
            errorMessage = "OnCreate: ${e.message}"
            invalidate()
        }
    }

    override fun onDestroy(owner: LifecycleOwner) {
        try { carContext.getCarService(AppManager::class.java).setSurfaceCallback(null) } catch (_: Exception) {}
        presentation?.dismiss()
        presentation = null
        virtualDisplay?.release()
        virtualDisplay = null
    }

    override fun onGetTemplate(): Template {
        if (errorMessage != null) {
            return MessageTemplate.Builder(errorMessage!!)
                .setTitle("CarHub Error")
                .setHeaderAction(Action.BACK)
                .addAction(Action.Builder().setTitle("Exit").setOnClickListener { screenManager.pop() }.build())
                .build()
        }
        return NavigationTemplate.Builder()
            .setActionStrip(
                ActionStrip.Builder()
                    .addAction(Action.Builder().setTitle("Reload").setOnClickListener { presentation?.webView?.reload() }.build())
                    .addAction(Action.Builder().setTitle("Close").setOnClickListener { screenManager.pop() }.build())
                    .build()
            )
            .build()
    }
}

class CarPresentation(
    outerContext: Context, 
    display: Display,
    private val initialUrl: String
) : Presentation(outerContext, display) {

    var webView: WebView? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window?.setType(WindowManager.LayoutParams.TYPE_PRIVATE_PRESENTATION)

        webView = WebView(context).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.useWideViewPort = true
            settings.loadWithOverviewMode = true
            settings.builtInZoomControls = true
            settings.displayZoomControls = false
            settings.mediaPlaybackRequiresUserGesture = false

            webViewClient = object : WebViewClient() {
                override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                    super.onPageStarted(view, url, favicon)
                }
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?) = false
            }
            
            loadUrl(initialUrl)
        }
        
        setContentView(webView!!)
    }
}
